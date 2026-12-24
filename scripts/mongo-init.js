// Runs ONLY on first initialization of an empty Mongo volume.
const app = db.getSiblingDB('congdoan_portal');
app.createUser({
  user: process.env.MONGO_APP_USER,
  pwd: process.env.MONGO_APP_PASSWORD,
  roles: [{ role: 'readWrite', db: 'congdoan_portal' }],
});
app.createUser({
  user: process.env.MONGO_BACKUP_USER,
  pwd: process.env.MONGO_BACKUP_PASSWORD,
  roles: [{ role: 'read', db: 'congdoan_portal' }],
});
