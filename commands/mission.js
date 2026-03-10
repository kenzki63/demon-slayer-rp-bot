const {
  getCharacter,
  getActiveMission,
  createMission,
  updateMission,
  updateCharacter,
} = require('../utils/firebase');
const { MISSIONS, RANKS, getRankFromLevel, RANK_BASE_STATS, xpToNextLevel } = require('../data/lore');

module.exports = async function ({ sock, msg, from, sender, args, subCmd }) {
  const char = await getCharacter(sender);
  if (!char) {
    return sock.sendMessage(from, { text: `❌ Register first with *.register*` }, { quoted: msg });
  }

  // ── Claim completed mission ────────────────────────────────────────────────
  if (subCmd === 'claim') {
    const active = await getActiveMission(sender);
    if (!active) {
      return sock.sendMessage(from, { text: `❌ You have no active mission to claim.` }, { quoted: msg });
    }

    const now = Date.now();
    if (now < active.completesAt) {
      const remaining = active.completesAt - now;
      const mins = Math.ceil(remaining / 60000);
      return sock.sendMessage(from, {
        text: `⏳ Mission not yet complete!\n\n*${active.missionName}* finishes in *${mins} minute(s)*.\n\nCome back then to claim your reward!`,
      }, { quoted: msg });
    }

    // Mission complete
    const mission = MISSIONS.find(m => m.id === active.missionId);
    if (!mission) return;

    await updateMission(active.id, { status: 'completed', completedAt: now });

    // Apply rewards
    const newXp = char.xp + mission.rewardXp;
    const newCoins = char.coins + mission.rewardCoins;
    const missionsCompleted = char.missionsCompleted + 1;

    let level = char.level;
    let xp = newXp;
    let leveledUp = false;
    while (xp >= xpToNextLevel(level)) {
      xp -= xpToNextLevel(level);
      level++;
      leveledUp = true;
    }
    const newRank = getRankFromLevel(level);
    const stats = RANK_BASE_STATS[newRank];

    await updateCharacter(sender, {
      xp,
      level,
      rank: newRank,
      coins: newCoins,
      missionsCompleted,
      maxHp: stats.hp,
      atk: stats.atk,
      def: stats.def,
      spd: stats.spd,
    });

    let rewardText =
      `✅ *Mission Complete!*\n\n` +
      `📜 *${mission.name}*\n` +
      `🏅 Difficulty: ${mission.difficulty}\n\n` +
      `🎁 *Rewards:*\n` +
      `✨ +${mission.rewardXp} XP\n` +
      `💰 +${mission.rewardCoins} Coins\n\n`;

    if (leveledUp) {
      rewardText += `🎉 *LEVEL UP!* → Lv. ${level} | Rank: *${newRank}*\n`;
      if (newRank !== char.rank) {
        rewardText += `🏅 *RANK UP!* ${char.rank} → *${newRank}*!\n`;
      }
    }

    rewardText += `\n_Use *.mission* to start your next mission._`;

    return sock.sendMessage(from, { text: rewardText }, { quoted: msg });
  }

  // ── View mission list or start ─────────────────────────────────────────────
  const active = await getActiveMission(sender);
  if (active && active.status === 'active') {
    const now = Date.now();
    const remaining = Math.max(0, active.completesAt - now);
    const mins = Math.ceil(remaining / 60000);
    const isReady = remaining === 0;

    return sock.sendMessage(from, {
      text: `📜 *Active Mission:* ${active.missionName}\n\n` +
        (isReady
          ? `✅ *COMPLETE!* Use *.claim* to collect your rewards!`
          : `⏳ Completes in *${mins} minute(s)*.\n\nUse *.claim* when ready.`),
    }, { quoted: msg });
  }

  const missionNum = parseInt(args[0]);

  if (!missionNum || isNaN(missionNum)) {
    // Show available missions
    const rankIndex = RANKS.indexOf(char.rank);
    const available = MISSIONS.filter(m => RANKS.indexOf(m.minRank) <= rankIndex);

    const missionList = available.map((m, i) =>
      `*${i + 1}.* ${m.name}\n    🔸 ${m.difficulty} | ✨ ${m.rewardXp} XP | 💰 ${m.rewardCoins} coins | ⏱ ${m.durationMs / 60000}min\n    _${m.description}_`
    ).join('\n\n');

    return sock.sendMessage(from, {
      text: `📜 *AVAILABLE MISSIONS*\n\n${missionList}\n\n_Use *.mission <number>* to start a mission._`,
    }, { quoted: msg });
  }

  const rankIndex = RANKS.indexOf(char.rank);
  const available = MISSIONS.filter(m => RANKS.indexOf(m.minRank) <= rankIndex);
  const chosen = available[missionNum - 1];

  if (!chosen) {
    return sock.sendMessage(from, {
      text: `❌ Invalid mission number. Use *.mission* to see available missions.`,
    }, { quoted: msg });
  }

  // Start mission
  const completesAt = Date.now() + chosen.durationMs;
  await createMission({
    jid: sender,
    missionId: chosen.id,
    missionName: chosen.name,
    status: 'active',
    startedAt: Date.now(),
    completesAt,
  }); 

  const mins = Math.floor(chosen.durationMs / 60000);

  return sock.sendMessage(from, {
    text: `⚔️ *Mission Started!*\n\n` +
      `📜 *${chosen.name}*\n` +
      `_${chosen.description}_\n\n` +
      `🔸 Difficulty: *${chosen.difficulty}*\n` +
      `⏱ Duration: *${mins} minutes*\n` +
      `🎁 Rewards: ✨${chosen.rewardXp} XP | 💰${chosen.rewardCoins} coins\n\n` +
      `_Come back in ${mins} minutes and use *.claim* to collect your rewards!_`,
  }, { quoted: msg });
};
