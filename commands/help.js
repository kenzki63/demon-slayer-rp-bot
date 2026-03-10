module.exports = async function ({ sock, msg, from, args }) {
  const section = args[0]?.toLowerCase();

  const menus = {
    main: `╔══════════════════════╗\n` +
      `    ⚔️ *KIMETSU BOT HELP* ⚔️\n` +
      `╚══════════════════════╝\n\n` +
      `📋 *Categories:*\n` +
      `• *.help character* — Registration & profile\n` +
      `• *.help battle* — PvP combat system\n` +
      `• *.help mission* — Missions & quests\n` +
      `• *.help admin* — Admin commands\n\n` +
      `_Use a category for detailed commands._`,

    character: `⚔️ *CHARACTER COMMANDS*\n\n` +
      `*.register <Name> <BreathStyle>*\n_Register your character_\n\n` +
      `*.profile*\n_View your profile_\n\n` +
      `*.profile <Name>*\n_View another player's profile_\n\n` +
      `*.list*\n_See all registered Slayers_`,

    battle: `⚔️ *BATTLE COMMANDS*\n\n` +
      `*.battle <CharacterName>*\n_Challenge a player to PvP_\n\n` +
      `*.accept*\n_Accept an incoming challenge_\n\n` +
      `*.attack*\n_Attack during your turn_\n\n` +
      `*.flee*\n_Escape from battle (costs XP)_\n\n` +
      `_Battles use ATK, DEF, and SPD stats._\n_Level up to increase your power!_`,

    mission: `📜 *MISSION COMMANDS*\n\n` +
      `*.mission*\n_View available missions_\n\n` +
      `*.mission <number>*\n_Start a mission by number_\n\n` +
      `*.claim*\n_Claim completed mission rewards_\n\n` +
      `_Missions reward XP and Coins._\n_Higher rank unlocks harder missions!_`,

    admin: `🛡️ *ADMIN COMMANDS*\n\n` +
      `*.ban <Name> [reason]*\n_Ban a character from the RP_\n\n` +
      `*.unban <Name>*\n_Unban a character_\n\n` +
      `*.kick <Name>*\n_Remove a player from the group_\n\n` +
      `*.setrank <Name> <Rank>*\n_Override a player's rank_\n\n` +
      `*.removechar <Name>*\n_Delete a character entirely_\n\n` +
      `_These commands require group admin privileges._`,
  };

  const text = menus[section] || menus.main;
  return sock.sendMessage(from, { text }, { quoted: msg });
};
