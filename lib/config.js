// ABDULRAHEEM MD pairing portal config.
// Secrets live ONLY in Vercel environment variables
// (Vercel -> project vortex-pair -> Settings -> Environment Variables):
//   ADMIN_USER   admin username
//   ADMIN_PASS   admin password (owner sets it himself)
//   MONGODB_URI  MongoDB connection link (same database as the bot)
// Nothing secret is written in this repo.

module.exports = {
  ADMIN_USER: process.env.ADMIN_USER || '',
  ADMIN_PASS: process.env.ADMIN_PASS || '',
  MONGODB_URI: process.env.MONGODB_URI || ''
};
