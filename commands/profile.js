const { getCharacter, getCharacterByName } = require('../utils/firebase');
const { xpToNextLevel } = require('../data/lore');

module.exports = async function ({ sock, msg, from, sender, args }) {
  let char;

  if (args[0]) {
    // View someone else's profile by name
    char = await getCharacterByName(args[0].toLowerCase());
    if (!char) {
      return sock.sendMessage(from, {
        text: `❌ No character named *${args[0]}* found.`,
      }, { quoted: msg });
    }
  } else {
    char = await getCharacter(sender);
    if (!char) {
      return sock.sendMessage(from, {
        text: `❌ You don't have a registered character!\nUse *.register <Name> <BreathStyle>* to start.`,
      }, { quoted: msg });
    }
  }

  const xpNeeded = xpToNextLevel(char.level);
  const xpBar = buildXpBar(char.xp, xpNeeded);
  const hpBar = buildHpBar(char.hp, char.maxHp);
  const winRate = char.wins + char.losses > 0
    ? Math.round((char.wins / (char.wins + char.losses)) * 100)
    : 0;

  const profileText =
    `╔══════════════════════╗\n` +
    `   ⚔️ *SLAYER PROFILE* ⚔️\n` +
    `╚══════════════════════╝\n\n` +
    `🧑 *${char.displayName || char.name}*${char.isCanon ? ' _(Canon)_' : ''}\n` +
    `💨 Breath: *${char.breathStyle}*\n` +
    `🏅 Rank: *${char.rank}*  |  Lv. *${char.level}*\n\n` +
    `❤️ HP: ${char.hp}/${char.maxHp}\n` +
    `${hpBar}\n\n` +
    `✨ XP: ${char.xp}/${xpNeeded}\n` +
    `${xpBar}\n\n` +
    `⚔️ ATK: *${char.atk}*  |  🛡️ DEF: *${char.def}*  |  💨 SPD: *${char.spd}*\n` +
    `💰 Coins: *${char.coins}*\n\n` +
    `🏆 Battles: *${char.wins}W* / *${char.losses}L* (${winRate}% win rate)\n` +
    `📜 Missions Completed: *${char.missionsCompleted}*\n\n` +
    `_Registered: ${new Date(char.registeredAt).toLocaleDateString()}_`;

  return sock.sendMessage(from, { text: profileText }, { quoted: msg });
};

function buildXpBar(current, max, length = 15) {
  const filled = Math.round((current / max) * length);
  return '▓'.repeat(filled) + '░'.repeat(length - filled);
}

function buildHpBar(current, max, length = 15) {
  const filled = Math.round((current / max) * length);
  const pct = current / max;
  const char = pct > 0.5 ? '🟩' : pct > 0.25 ? '🟨' : '🟥';
  return char.repeat(filled) + '⬛'.repeat(length - filled);
}
