const register = require('../commands/register');
const profile = require('../commands/profile');
const list = require('../commands/list');
const battle = require('../commands/battle');
const mission = require('../commands/mission');
const admin = require('../commands/admin');
const help = require('../commands/help');
const { isBanned } = require('./firebase');

async function handleCommand({ sock, msg, from, sender, cmd, args, isGroup }) {
  // Check ban
  if (await isBanned(sender)) {
    return sock.sendMessage(from, {
      text: `🚫 You are banned from participating in this RP. Contact an admin.`,
    }, { quoted: msg });
  }

  const ctx = { sock, msg, from, sender, args, isGroup };

  switch (cmd) {
    case 'register':   return register(ctx);
    case 'profile':    return profile(ctx);
    case 'list':       return list(ctx);
    case 'battle':     return battle(ctx);
    case 'accept':     return battle({ ...ctx, subCmd: 'accept' });
    case 'attack':     return battle({ ...ctx, subCmd: 'attack' });
    case 'flee':       return battle({ ...ctx, subCmd: 'flee' });
    case 'mission':    return mission(ctx);
    case 'claim':      return mission({ ...ctx, subCmd: 'claim' });
    // Admin commands
    case 'ban':        return admin({ ...ctx, subCmd: 'ban' });
    case 'unban':      return admin({ ...ctx, subCmd: 'unban' });
    case 'kick':       return admin({ ...ctx, subCmd: 'kick' });
    case 'setrank':    return admin({ ...ctx, subCmd: 'setrank' });
    case 'removechar': return admin({ ...ctx, subCmd: 'removechar' });
    case 'help':       return help(ctx);
    default:
      return sock.sendMessage(from, {
        text: `❓ Unknown command. Use *.help* to see all commands.`,
      }, { quoted: msg });
  }
}

module.exports = { handleCommand };
