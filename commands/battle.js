const {
  getCharacter,
  getCharacterByName,
  createBattle,
  getBattle,
  getActiveBattleByJid,
  updateBattle,
  updateCharacter,
} = require('../utils/firebase');
const { RANK_BASE_STATS, getRankFromLevel, xpToNextLevel } = require('../data/lore');

// Battle moves with flavor text
const MOVES = [
  { name: 'First Form', multiplier: 1.0, flavors: ['slashes with precision', 'strikes cleanly', 'cuts through the air'] },
  { name: 'Second Form', multiplier: 1.2, flavors: ['pivots and double-strikes', 'flows like water', 'dances around'] },
  { name: 'Third Form', multiplier: 1.4, flavors: ['unleashes a rushing combo', 'pushes forward fiercely', 'overwhelms'] },
  { name: 'Final Form', multiplier: 1.8, flavors: ['releases their ultimate technique!', 'channels all their energy!', 'goes all out!'] },
];

module.exports = async function ({ sock, msg, from, sender, args, subCmd }) {
  const char = await getCharacter(sender);
  if (!char) {
    return sock.sendMessage(from, { text: `❌ Register first with *.register*` }, { quoted: msg });
  }

  // ── Challenge someone ──────────────────────────────────────────────────────
  if (!subCmd) {
    const targetName = args[0];
    if (!targetName) {
      return sock.sendMessage(from, {
        text: `⚔️ *Battle Usage:*\n\n*.battle <CharacterName>* — Challenge someone\n*.accept* — Accept a challenge\n*.attack* — Attack during battle\n*.flee* — Flee from battle`,
      }, { quoted: msg });
    }

    // Check if already in battle
    const existing = await getActiveBattleByJid(sender);
    if (existing) {
      return sock.sendMessage(from, {
        text: `⚠️ You already have an active battle! Finish it first.`,
      }, { quoted: msg });
    }

    const target = await getCharacterByName(targetName.toLowerCase());
    if (!target) {
      return sock.sendMessage(from, {
        text: `❌ No character named *${targetName}* found.`,
      }, { quoted: msg });
    }

    if (target.jid === sender) {
      return sock.sendMessage(from, { text: `🤣 You can't battle yourself!` }, { quoted: msg });
    }

    const battleId = await createBattle({
      challenger: sender,
      challengerName: char.displayName || char.name,
      challengerHp: char.hp,
      challengerMaxHp: char.maxHp,
      opponent: target.jid,
      opponentName: target.displayName || target.name,
      opponentHp: target.hp,
      opponentMaxHp: target.maxHp,
      turn: sender, // challenger goes first after accept
      status: 'pending',
      createdAt: Date.now(),
      groupJid: from,
    });

    return sock.sendMessage(from, {
      text: `⚔️ *BATTLE CHALLENGE!*\n\n*${char.displayName || char.name}* challenges *${target.displayName || target.name}* to a duel!\n\n@${target.jid.split('@')[0]}, use *.accept* to begin the battle!\n\n_Battle expires in 5 minutes._`,
      mentions: [target.jid],
    }, { quoted: msg });
  }

  // ── Accept battle ──────────────────────────────────────────────────────────
  if (subCmd === 'accept') {
    const battle = await getActiveBattleByJid(sender);
    if (!battle || battle.opponent !== sender) {
      return sock.sendMessage(from, { text: `❌ You have no pending battle challenge.` }, { quoted: msg });
    }

    await updateBattle(battle.id, { status: 'active', turn: battle.challenger });

    return sock.sendMessage(from, {
      text: `⚔️ *BATTLE BEGINS!*\n\n` +
        `🔴 *${battle.challengerName}* — HP: ${battle.challengerHp}/${battle.challengerMaxHp}\n` +
        `🔵 *${battle.opponentName}* — HP: ${battle.opponentHp}/${battle.opponentMaxHp}\n\n` +
        `*${battle.challengerName}* goes first!\n\n` +
        `Use *.attack* to strike or *.flee* to escape.`,
    }, { quoted: msg });
  }

  // ── Attack ─────────────────────────────────────────────────────────────────
  if (subCmd === 'attack') {
    const battle = await getBattleForPlayer(sender);
    if (!battle) {
      return sock.sendMessage(from, { text: `❌ You're not in an active battle.` }, { quoted: msg });
    }

    if (battle.turn !== sender) {
      return sock.sendMessage(from, { text: `⏳ It's not your turn yet! Wait for your opponent.` }, { quoted: msg });
    }

    const isChallenger = battle.challenger === sender;
    const attackerChar = await getCharacter(sender);
    const defenderJid = isChallenger ? battle.opponent : battle.challenger;
    const defenderChar = await getCharacter(defenderJid);

    // Pick random move
    const move = MOVES[Math.floor(Math.random() * MOVES.length)];
    const flavor = move.flavors[Math.floor(Math.random() * move.flavors.length)];

    // Calculate damage
    const rawDmg = Math.max(1, Math.floor(
      (attackerChar.atk * move.multiplier) - (defenderChar.def * 0.5) + (Math.random() * 10 - 5)
    ));
    const dmg = Math.max(1, rawDmg);

    // Critical hit (10% chance)
    const isCrit = Math.random() < 0.1;
    const finalDmg = isCrit ? Math.floor(dmg * 1.5) : dmg;

    // Update HP
    const hpField = isChallenger ? 'opponentHp' : 'challengerHp';
    const newHp = Math.max(0, (isChallenger ? battle.opponentHp : battle.challengerHp) - finalDmg);
    const nextTurn = defenderJid;

    const attackerName = isChallenger ? battle.challengerName : battle.opponentName;
    const defenderName = isChallenger ? battle.opponentName : battle.challengerName;

    let battleUpdate = { [hpField]: newHp, turn: nextTurn };
    let resultText = '';

    if (newHp <= 0) {
      // Battle over
      battleUpdate.status = 'finished';
      battleUpdate.winner = sender;
      battleUpdate.loser = defenderJid;

      await updateBattle(battle.id, battleUpdate);

      // XP & coin rewards
      const xpGain = 60 + Math.floor(Math.random() * 40);
      const coinsGain = 30 + Math.floor(Math.random() * 20);
      await applyBattleRewards(sender, xpGain, coinsGain, true);
      await applyBattleRewards(defenderJid, 10, 5, false);
      // Restore HP
      await updateCharacter(sender, { hp: attackerChar.maxHp });
      await updateCharacter(defenderJid, { hp: Math.floor(defenderChar.maxHp * 0.3) });

      resultText =
        `⚔️ *${attackerName}* ${flavor} — *${move.name}!*\n` +
        (isCrit ? `💥 *CRITICAL HIT!*\n` : '') +
        `💢 Dealt *${finalDmg} damage*!\n\n` +
        `💀 *${defenderName}* has been defeated!\n\n` +
        `🏆 *${attackerName} WINS!*\n` +
        `+${xpGain} XP | +${coinsGain} coins\n` +
        `_${defenderName} lost 0 coins but gained +10 XP for the fight._`;
    } else {
      await updateBattle(battle.id, battleUpdate);

      const defHp = isChallenger ? newHp : battle.challengerHp;
      const atkHp = isChallenger ? battle.challengerHp : newHp;

      resultText =
        `⚔️ *${attackerName}* ${flavor} — *${move.name}!*\n` +
        (isCrit ? `💥 *CRITICAL HIT!*\n` : '') +
        `💢 Dealt *${finalDmg} damage*!\n\n` +
        `🔴 *${battle.challengerName}* HP: ${isChallenger ? atkHp : defHp}/${battle.challengerMaxHp}\n` +
        `🔵 *${battle.opponentName}* HP: ${isChallenger ? defHp : atkHp}/${battle.opponentMaxHp}\n\n` +
        `_${defenderName}'s turn. Use *.attack* or *.flee*_`;
    }

    return sock.sendMessage(from, { text: resultText }, { quoted: msg });
  }

  // ── Flee ───────────────────────────────────────────────────────────────────
  if (subCmd === 'flee') {
    const battle = await getBattleForPlayer(sender);
    if (!battle) {
      return sock.sendMessage(from, { text: `❌ You're not in an active battle.` }, { quoted: msg });
    }

    await updateBattle(battle.id, { status: 'fled', fleedBy: sender });
    const fleerName = battle.challenger === sender ? battle.challengerName : battle.opponentName;

    return sock.sendMessage(from, {
      text: `💨 *${fleerName}* has fled the battle!\n_Cowardice has its consequences... -5 XP_`,
    }, { quoted: msg });
  }
};

async function getBattleForPlayer(jid) {
  const battle = await getActiveBattleByJid(jid);
  if (!battle || battle.status !== 'active') return null;
  return battle;
}

async function applyBattleRewards(jid, xpGain, coinsGain, isWinner) {
  const char = await require('../utils/firebase').getCharacter(jid);
  if (!char) return;

  const newXp = char.xp + xpGain;
  const newCoins = char.coins + coinsGain;
  const wins = isWinner ? char.wins + 1 : char.wins;
  const losses = isWinner ? char.losses : char.losses + 1;

  // Level up check
  let level = char.level;
  let xp = newXp;
  while (xp >= xpToNextLevel(level)) {
    xp -= xpToNextLevel(level);
    level++;
  }
  const newRank = getRankFromLevel(level);
  const stats = RANK_BASE_STATS[newRank];

  await updateCharacter(jid, {
    xp,
    level,
    rank: newRank,
    coins: newCoins,
    wins,
    losses,
    maxHp: stats.hp,
    atk: stats.atk,
    def: stats.def,
    spd: stats.spd,
  });
}
