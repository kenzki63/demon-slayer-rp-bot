const { listAllCharacters } = require('../utils/firebase');

module.exports = async function ({ sock, msg, from }) {
  const characters = await listAllCharacters();

  if (!characters.length) {
    return sock.sendMessage(from, {
      text: `📋 No characters registered yet.\nBe the first! Use *.register <n> <BreathStyle>*`,
    }, { quoted: msg });
  }

  // Sort by rank then level
  const rankOrder = [
    'Hashira', 'Kinoe', 'Kinoto', 'Hinoe', 'Hinoto',
    'Tsuchinoe', 'Tsuchinoto', 'Kanoe', 'Kanoto', 'Mizunoe', 'Mizunoto',
  ];
  characters.sort((a, b) => {
    const rankDiff = rankOrder.indexOf(a.rank) - rankOrder.indexOf(b.rank);
    if (rankDiff !== 0) return rankDiff;
    return b.level - a.level;
  });

  const rows = characters.map((c, i) => {
    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
    return `${medal} *${c.displayName || c.name}* — ${c.rank} Lv.${c.level} | ${c.breathStyle}`;
  });

  const text =
    `⚔️ *REGISTERED SLAYERS* ⚔️\n` +
    `Total: ${characters.length} Slayer(s)\n` +
    `━━━━━━━━━━━━━━━━━━━━━━\n` +
    rows.join('\n') +
    `\n━━━━━━━━━━━━━━━━━━━━━━\n` +
    `_Use *.profile <name>* to view details_`;

  return sock.sendMessage(from, { text }, { quoted: msg });
};
