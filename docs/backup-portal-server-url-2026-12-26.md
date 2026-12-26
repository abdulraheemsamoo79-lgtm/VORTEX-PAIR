# Backup: portal SERVER 01 URL before Railway shift (2026-12-26)
Old: https://vortex-md-production-140618d8.up.railway.app
New: https://vortex-md-production-a605fb49.up.railway.app
Restore: set data/servers.json server1 url back to old value and redeploy.
Note: Vercel MONGODB_URI env not set (storage:false), live list comes from data/servers.json.
