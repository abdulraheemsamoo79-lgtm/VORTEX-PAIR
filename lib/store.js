// Server-list storage for the ABDULRAHEEM MD pairing portal.
//
// The list (servers + per-server user limit) lives in the owner's
// MongoDB, collection "portal_servers", one document:
//   { _id: "servers", servers: [ {id,name,url,limit}, ... ] }
// Connection comes from the MONGODB_URI environment variable on
// Vercel (never from this repo). Until that variable is set, reads
// fall back to the bundled data/servers.json and admin saves return
// a clear setup error instead of pretending to save.

const fs = require('fs');
const path = require('path');
const config = require('./config');

const DATA_PATH = path.join(__dirname, '..', 'data', 'servers.json');
const DOC_ID = 'servers';
const COLLECTION = 'portal_servers';

function loadServers() {
  try {
    const raw = fs.readFileSync(DATA_PATH, 'utf8');
    const data = JSON.parse(raw || '[]');
    return Array.isArray(data) ? data : [];
  } catch (_) {
    return [];
  }
}

function storageConfigured() {
  return /^mongodb(\+srv)?:\/\//.test(config.MONGODB_URI || '');
}
// Back-compat name used by older code paths.
const kvConfigured = storageConfigured;

// Cached client: serverless functions reuse the warm instance.
let clientPromise = null;
async function mongoCollection() {
  if (!storageConfigured()) return null;
  if (!clientPromise) {
    const { MongoClient } = require('mongodb');
    const client = new MongoClient(config.MONGODB_URI, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
      maxPoolSize: 5
    });
    clientPromise = client.connect().then(() => client).catch((e) => {
      clientPromise = null;
      throw e;
    });
  }
  const client = await clientPromise;
  // Database name comes from the URI path; default abdulraheem_md.
  let dbName = 'abdulraheem_md';
  try {
    const p = new URL(config.MONGODB_URI).pathname.replace(/^\//, '');
    if (p) dbName = decodeURIComponent(p);
  } catch (_) {}
  return client.db(dbName).collection(COLLECTION);
}

function cleanServerList(list) {
  if (!Array.isArray(list)) return null;
  const out = [];
  for (const s of list) {
    if (!s || typeof s !== 'object') continue;
    const id = String(s.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
    const name = String(s.name || '').trim();
    const url = cleanUrl(String(s.url || ''));
    let limit = parseInt(s.limit ?? 50, 10);
    if (!limit || limit < 1 || limit > 100000) limit = 50;
    if (id && name && url) out.push({ id, name, url, limit });
  }
  return out;
}

async function loadServersLive() {
  if (storageConfigured()) {
    try {
      const col = await mongoCollection();
      const doc = await col.findOne({ _id: DOC_ID });
      const list = doc ? cleanServerList(doc.servers) : null;
      if (list) return list;
      // Empty collection: bundled defaults until first admin save.
    } catch (_) { /* unreachable Mongo: bundled fallback */ }
  }
  return loadServers();
}

async function saveServersLive(servers) {
  if (!storageConfigured()) return false;
  const col = await mongoCollection();
  await col.updateOne(
    { _id: DOC_ID },
    { $set: { servers: cleanServerList(servers) || [], updatedAt: new Date() } },
    { upsert: true }
  );
  return true;
}

function cleanUrl(url) {
  const u = String(url || '').trim();
  if (!/^https?:\/\//i.test(u)) return '';
  return u.replace(/\/+$/, '');
}

function safeServerUrl(url) {
  const u = cleanUrl(url);
  if (!u) return false;
  let parts;
  try { parts = new URL(u); } catch (_) { return false; }
  const host = (parts.hostname || '').toLowerCase();
  if (!host) return false;
  if (host === 'localhost' || host === '::1' || host.endsWith('.local')) return false;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
    const octets = host.split('.').map(Number);
    const [a, b] = octets;
    if (a === 10 || a === 127 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254)) return false;
  }
  return true;
}

function findServer(servers, id) {
  return servers.find((s) => (s.id || '') === id) || null;
}

module.exports = { loadServers, loadServersLive, saveServersLive, storageConfigured, kvConfigured, cleanUrl, safeServerUrl, findServer, cleanServerList, DATA_PATH };
