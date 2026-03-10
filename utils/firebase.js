const admin = require("firebase-admin");
const serviceAccount = require("../serviceAccountKey.json"); // Download from Firebase Console

let db;

async function initFirebase() {
  try {
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    }

    db = admin.firestore();
    console.log("🔥 Firebase connected!");
  } catch (error) {
    console.error(
      "❌ Firebase initialization failed. Please ensure Firestore is enabled and a database exists for the project in the Firebase Console.",
    );
    console.error(error);
    throw error;
  }
}

function getDb() {
  return db;
}

// ─── Characters ────────────────────────────────────────────────────────────────

async function getCharacter(jid) {
  const doc = await db.collection("characters").doc(jid).get();
  return doc.exists ? doc.data() : null;
}

async function getCharacterByName(name) {
  const snap = await db
    .collection("characters")
    .where("name", "==", name.toLowerCase())
    .limit(1)
    .get();
  if (snap.empty) return null;
  const doc = snap.docs[0];
  return { jid: doc.id, ...doc.data() };
}

async function registerCharacter(jid, characterData) {
  await db.collection("characters").doc(jid).set(characterData);
}

async function updateCharacter(jid, updates) {
  await db.collection("characters").doc(jid).update(updates);
}

async function deleteCharacter(jid) {
  await db.collection("characters").doc(jid).delete();
}

async function listAllCharacters() {
  const snap = await db.collection("characters").get();
  return snap.docs.map((d) => ({ jid: d.id, ...d.data() }));
}

// ─── Battles ───────────────────────────────────────────────────────────────────

async function createBattle(battleData) {
  const ref = await db.collection("battles").add(battleData);
  return ref.id;
}

async function getBattle(battleId) {
  const doc = await db.collection("battles").doc(battleId).get();
  return doc.exists ? { id: doc.id, ...doc.data() } : null;
}

async function getActiveBattleByJid(jid) {
  const snap = await db
    .collection("battles")
    .where("status", "==", "pending")
    .where("challenger", "==", jid)
    .limit(1)
    .get();
  if (!snap.empty) return { id: snap.docs[0].id, ...snap.docs[0].data() };

  const snap2 = await db
    .collection("battles")
    .where("status", "==", "pending")
    .where("opponent", "==", jid)
    .limit(1)
    .get();
  if (!snap2.empty) return { id: snap2.docs[0].id, ...snap2.docs[0].data() };

  return null;
}

async function updateBattle(battleId, updates) {
  await db.collection("battles").doc(battleId).update(updates);
}

// ─── Missions ──────────────────────────────────────────────────────────────────

async function getActiveMission(jid) {
  const snap = await db
    .collection("missions")
    .where("jid", "==", jid)
    .where("status", "==", "active")
    .limit(1)
    .get();
  return snap.empty ? null : { id: snap.docs[0].id, ...snap.docs[0].data() };
}

async function createMission(missionData) {
  const ref = await db.collection("missions").add(missionData);
  return ref.id;
}

async function updateMission(missionId, updates) {
  await db.collection("missions").doc(missionId).update(updates);
}

// ─── Bans ──────────────────────────────────────────────────────────────────────

async function banCharacter(jid, reason) {
  await db
    .collection("bans")
    .doc(jid)
    .set({ jid, reason, bannedAt: Date.now() });
}

async function isBanned(jid) {
  const doc = await db.collection("bans").doc(jid).get();
  return doc.exists;
}

async function unbanCharacter(jid) {
  await db.collection("bans").doc(jid).delete();
}

module.exports = {
  initFirebase,
  getDb,
  getCharacter,
  getCharacterByName,
  registerCharacter,
  updateCharacter,
  deleteCharacter,
  listAllCharacters,
  createBattle,
  getBattle,
  getActiveBattleByJid,
  updateBattle,
  getActiveMission,
  createMission,
  updateMission,
  banCharacter,
  isBanned,
  unbanCharacter,
};
