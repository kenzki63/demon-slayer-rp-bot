const {
  getCharacter,
  getCharacterByName,
  registerCharacter,
} = require('../utils/firebase');
const { BREATH_STYLES, CANON_CHARACTERS, RANK_BASE_STATS } = require('../data/lore');

module.exports = async function ({ sock, msg, from, sender, args }) {
  const existing = await getCharacter(sender);
  if (existing) {
    return sock.sendMessage(from, {
      text: `⚠️ You already have a registered character: *${existing.name}*.\nUse *.profile* to view your stats.`,
    }, { quoted: msg });
  }

  const characterName = args[0];
  const breathStyle = args.slice(1).join(' ');

  if (!characterName) {
    return sock.sendMessage(from, {
      text: `📋 *Registration Usage:*\n\n*.register <CharacterName> <BreathStyle>*\n\nExample:\n_.register Tanjiro Breath of Water_\n\n*Available Breath Styles:*\n${BREATH_STYLES.map((b, i) => `${i + 1}. ${b}`).join('\n')}`,
    }, { quoted: msg });
  }

  const normalizedName = characterName.toLowerCase();
  const finalBreath = breathStyle || 'Original Breath';

  // Check breath style validity
  const breathValid = BREATH_STYLES.some(b => b.toLowerCase() === finalBreath.toLowerCase()) || finalBreath === 'Original Breath';
  if (!breathValid) {
    return sock.sendMessage(from, {
      text: `❌ Invalid Breath Style: *${finalBreath}*\n\nUse *.register* with no args to see valid options.`,
    }, { quoted: msg });
  }

  // Check duplicate character name
  const duplicate = await getCharacterByName(normalizedName);
  if (duplicate) {
    return sock.sendMessage(from, {
      text: `❌ The character *${characterName}* is already taken by another player!\n\nChoose a different name to register.`,
    }, { quoted: msg });
  }

  const isCanon = CANON_CHARACTERS.includes(normalizedName);
  const startingStats = RANK_BASE_STATS['Mizunoto'];

  const newCharacter = {
    name: normalizedName,
    displayName: characterName,
    breathStyle: finalBreath,
    rank: 'Mizunoto',
    level: 1,
    xp: 0,
    coins: 50,
    hp: startingStats.hp,
    maxHp: startingStats.hp,
    atk: startingStats.atk,
    def: startingStats.def,
    spd: startingStats.spd,
    wins: 0,
    losses: 0,
    missionsCompleted: 0,
    isCanon,
    registeredAt: Date.now(),
    jid: sender,
  };

  await registerCharacter(sender, newCharacter);

  return sock.sendMessage(from, {
    text: `⚔️ *Character Registered!*\n\n` +
      `🧑 Name: *${characterName}*${isCanon ? ' _(Canon)_' : ''}\n` +
      `💨 Breath Style: *${finalBreath}*\n` +
      `🏅 Rank: *Mizunoto* (Rank 1)\n` +
      `❤️ HP: ${startingStats.hp} | ⚔️ ATK: ${startingStats.atk} | 🛡️ DEF: ${startingStats.def}\n\n` +
      `_Your journey as a Demon Slayer begins now._\n\n` +
      `Use *.profile* to view your character.\nUse *.mission* to start your first mission.`,
  }, { quoted: msg });
};
