# ⚔️ KimetsuBot — Demon Slayer WhatsApp RP Bot

A full-featured WhatsApp roleplay bot for Demon Slayer-themed group chats.
Built with **Baileys** (Node.js) + **Firebase Firestore**.

---

## 🚀 Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable **Firestore Database** (start in test mode or configure rules)
4. Go to **Project Settings → Service Accounts → Generate new private key**
5. Save the downloaded file as `serviceAccountKey.json` in the root of this project

### 3. Start the Bot

```bash
npm start
```

A QR code will appear in your terminal.
Scan it with the WhatsApp account you want to use as the bot.

### 4. (Optional) Run the Website Preview

The repo includes a static landing page (`index.html`) that can optionally show live leaderboard data from your Firestore `characters` collection.

1. In Firebase Console, add a **Web App** (Project Settings → Add App → Web). Copy the config values.
2. Open `index.html` and replace the `firebaseConfig` placeholders (near the bottom of the file).
3. Run a local server:

```bash
npm run web
```

4. Open the URL shown in your browser (usually http://localhost:3000).

> ⚠️ The website will only show live data if the Firebase config is filled in correctly and your Firestore database has `characters` documents.

> ⚠️ Use a **dedicated WhatsApp number** for the bot, not your personal one.

### 5. Deploy the Website Online (Optional)

You can host the static `index.html` online so anyone can view your leaderboard and bot info.

#### Option A — Firebase Hosting (recommended)

1. In Firebase Console, go to **Hosting** and click **Get started**.
2. Install Firebase CLI if you haven't:

```bash
npm install -g firebase-tools
```

3. Log in and initialize hosting in this repo:

```bash
firebase login
firebase init hosting
```

Choose the project, set `public` to `.` (or `public` if you create a folder), and say **No** to SPA rewrite unless you want it.

4. Deploy:

```bash
firebase deploy --only hosting
```

#### Option B — GitHub Pages

1. Push this repo to GitHub.
2. In the repo Settings → Pages, choose `main` (or your branch) and `/ (root)`.
3. Wait a minute, then open the provided URL.

#### Option C — Netlify / Vercel

- Drag `index.html` (and the repo folder) into Netlify deploy UI, or connect the GitHub repo.
- Vercel works similarly: import repo and deploy.

> ✅ Reminder: The site will only show live leaderboard data once you fill in the Firebase Web config in `index.html` and allow read access to `characters` in your Firestore rules.

---

## 📁 Project Structure

```
kimetsu-bot/
├── index.js                  # Main entry point
├── package.json
├── serviceAccountKey.json    # Firebase credentials (DO NOT COMMIT)
├── auth_info/                # Auto-generated Baileys session files
├── commands/
│   ├── register.js           # .register command
│   ├── profile.js            # .profile command
│   ├── list.js               # .list command
│   ├── battle.js             # .battle / .attack / .accept / .flee
│   ├── mission.js            # .mission / .claim
│   ├── admin.js              # Admin-only commands
│   └── help.js               # .help command
├── utils/
│   ├── commandHandler.js     # Routes all commands
│   └── firebase.js           # Firebase CRUD helpers
└── data/
    └── lore.js               # Ranks, breath styles, missions, XP tables
```

---

## ⚔️ Commands Reference

### Character

| Command                          | Description                   |
| -------------------------------- | ----------------------------- |
| `.register <Name> <BreathStyle>` | Register your character       |
| `.profile`                       | View your own profile         |
| `.profile <Name>`                | View another player's profile |
| `.list`                          | See all registered slayers    |

### Battle

| Command          | Description               |
| ---------------- | ------------------------- |
| `.battle <Name>` | Challenge a player to PvP |
| `.accept`        | Accept a challenge        |
| `.attack`        | Attack on your turn       |
| `.flee`          | Escape from battle        |

### Missions

| Command        | Description                     |
| -------------- | ------------------------------- |
| `.mission`     | View available missions         |
| `.mission <#>` | Start a mission                 |
| `.claim`       | Claim completed mission rewards |

### Admin Only

| Command                  | Description              |
| ------------------------ | ------------------------ |
| `.ban <Name> [reason]`   | Ban a character          |
| `.unban <Name>`          | Unban a character        |
| `.kick <Name>`           | Remove player from group |
| `.setrank <Name> <Rank>` | Override a player's rank |
| `.removechar <Name>`     | Delete a character       |

---

## 🔥 Firebase Collections

| Collection   | Description                              |
| ------------ | ---------------------------------------- |
| `characters` | All registered characters (keyed by JID) |
| `battles`    | Active and completed PvP battles         |
| `missions`   | Active and completed missions            |
| `bans`       | Banned player JIDs                       |

---

## 📜 Recommended Firestore Rules

> These are the safest rules for the **bot** (server-side uses the Admin SDK, which bypasses rules).

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false; // Server-side only (Admin SDK bypasses this)
    }
  }
}
```

### ✅ If you want the website leaderboard to work (read-only)

Add a second rule set that allows public reads from the `characters` collection (only if you're okay with anyone viewing it):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /characters/{characterId} {
      allow read: if true;
      allow write: if false;
    }
  }
}
```

> ⚠️ Be careful: allowing public reads means anyone with your Firebase project ID can query the leaderboard data.

---

## ⚠️ Important Notes

- Add `serviceAccountKey.json` to `.gitignore`
- Add `auth_info/` to `.gitignore`
- The bot must be a **group admin** for kick functionality to work
- Node.js **v18+** required
