const {
  getCharacter,
  getCharacterByName,
  deleteCharacter,
  updateCharacter,
  banCharacter,
  unbanCharacter,
} = require('../utils/firebase');
const { RANKS } = require('../data/lore');

// Helper: check if sender is group admin
async function isAdmin(sock, groupJid, senderJid) {
  try {
    const meta = await sock.groupMetadata(groupJid);
    const participant = meta.participants.find(p => p.id === senderJid);
    return participant && (participant.admin === 'admin' || participant.admin === 'superadmin');
  } catch {
    return false;
  }
}

module.exports = async function ({ sock, msg, from, sender, args, subCmd, isGroup }) {
  if (!isGroup) {
    return sock.sendMessage(from, { text: `⚠️ Admin commands only work in groups.` }, { quoted: msg });
  }

  const admin = await isAdmin(sock, from, sender);
  if (!admin) {
    return sock.sendMessage(from, {
      text: `🚫 You must be a group admin to use this command.`,
    }, { quoted: msg });
  }

  // ── Ban a character ────────────────────────────────────────────────────────
  if (subCmd === 'ban') {
    const targetName = args[0];
    const reason = args.slice(1).join(' ') || 'Rule violation';
    if (!targetName) {
      return sock.sendMessage(from, { text: `Usage: *.ban <CharacterName> [reason]*` }, { quoted: msg });
    }

    const target = await getCharacterByName(targetName.toLowerCase());
    if (!target) {
      return sock.sendMessage(from, { text: `❌ No character named *${targetName}* found.` }, { quoted: msg });
    }

    await banCharacter(target.jid, reason);
    return sock.sendMessage(from, {
      text: `🚫 *${target.displayName || target.name}* has been banned.\nReason: _${reason}_`,
    }, { quoted: msg });
  }

  // ── Unban ──────────────────────────────────────────────────────────────────
  if (subCmd === 'unban') {
    const targetName = args[0];
    if (!targetName) {
      return sock.sendMessage(from, { text: `Usage: *.unban <CharacterName>*` }, { quoted: msg });
    }

    const target = await getCharacterByName(targetName.toLowerCase());
    if (!target) {
      return sock.sendMessage(from, { text: `❌ No character named *${targetName}* found.` }, { quoted: msg });
    }

    await unbanCharacter(target.jid);
    return sock.sendMessage(from, {
      text: `✅ *${target.displayName || target.name}* has been unbanned.`,
    }, { quoted: msg });
  }

  // ── Kick from group ────────────────────────────────────────────────────────
  if (subCmd === 'kick') {
    const targetName = args[0];
    if (!targetName) {
      return sock.sendMessage(from, { text: `Usage: *.kick <CharacterName>*` }, { quoted: msg });
    }

    const target = await getCharacterByName(targetName.toLowerCase());
    if (!target) {
      return sock.sendMessage(from, { text: `❌ No character named *${targetName}* found.` }, { quoted: msg });
    }

    try {
      await sock.groupParticipantsUpdate(from, [target.jid], 'remove');
      return sock.sendMessage(from, {
        text: `👢 *${target.displayName || target.name}* has been removed from the group.`,
      }, { quoted: msg });
    } catch {
      return sock.sendMessage(from, {
        text: `❌ Failed to remove participant. Make sure the bot is an admin.`,
      }, { quoted: msg });
    }
  }

  // ── Set rank override ─────────────────────────────────────────────────────
  if (subCmd === 'setrank') {
    const targetName = args[0];
    const rankName = args.slice(1).join(' ');
    if (!targetName || !rankName) {
      return sock.sendMessage(from, {
        text: `Usage: *.setrank <CharacterName> <Rank>*\n\nRanks: ${RANKS.join(', ')}`,
      }, { quoted: msg });
    }

    const target = await getCharacterByName(targetName.toLowerCase());
    if (!target) {
      return sock.sendMessage(from, { text: `❌ No character named *${targetName}* found.` }, { quoted: msg });
    }

    const validRank = RANKS.find(r => r.toLowerCase() === rankName.toLowerCase());
    if (!validRank) {
      return sock.sendMessage(from, {
        text: `❌ Invalid rank. Valid ranks: ${RANKS.join(', ')}`,
      }, { quoted: msg });
    }

    await updateCharacter(target.jid, { rank: validRank });
    return sock.sendMessage(from, {
      text: `✅ *${target.displayName || target.name}*'s rank set to *${validRank}* by admin.`,
    }, { quoted: msg });
  }

  // ── Remove character ──────────────────────────────────────────────────────
  if (subCmd === 'removechar') {
    const targetName = args[0];
    if (!targetName) {
      return sock.sendMessage(from, { text: `Usage: *.removechar <CharacterName>*` }, { quoted: msg });
    }

    const target = await getCharacterByName(targetName.toLowerCase());
    if (!target) {
      return sock.sendMessage(from, { text: `❌ No character named *${targetName}* found.` }, { quoted: msg });
    }

    await deleteCharacter(target.jid);
    return sock.sendMessage(from, {
      text: `🗑️ Character *${target.displayName || target.name}* has been removed by admin.`,
    }, { quoted: msg });
  }
};
