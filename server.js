const fs = require('fs');
const path = require('path');

const env = process.env;

// Everything below is deployment-invariant, so keep it out of the platform's
// environment panel. Anything already set there still wins.
env.SUB_STORE_BACKEND_API_HOST ||= '0.0.0.0';
// Deliberately not falling back to PORT: Railway injects PORT=8080 by default,
// which silently overrides this and leaves the backend listening somewhere the
// HTTP proxy is not pointing. Set SUB_STORE_BACKEND_API_PORT to move it.
env.SUB_STORE_BACKEND_API_PORT ||= '3001';
env.SUB_STORE_DATA_BASE_PATH ||= path.join(__dirname, 'data');
env.SUB_STORE_FRONTEND_PATH ||= path.join(__dirname, 'frontend');
env.SUB_STORE_BACKEND_SYNC_CRON ||= '0 */6 * * *';
env.SUB_STORE_BACKEND_UPLOAD_CRON ||= '0 */2 * * *';

// The backend has no authentication, so the secret prefix is the only thing
// standing between the public internet and every subscription stored here.
// MERGE mode also throws on startup unless the path is set, so refuse early
// with a message that explains what to do.
const prefix = env.SUB_STORE_FRONTEND_BACKEND_PATH;
if (!prefix || !prefix.startsWith('/')) {
    console.error(
        'SUB_STORE_FRONTEND_BACKEND_PATH is required and must start with "/".\n' +
            'Generate one with:\n' +
            `  node -e "console.log('/'+require('crypto').randomBytes(16).toString('hex'))"`,
    );
    process.exit(1);
}
if (prefix.length < 17) {
    console.warn(
        `[WARN] the backend prefix "${prefix}" is short enough to be guessed or ` +
            'scanned. Anyone who finds it gains full control of every subscription ' +
            'stored here. Use at least 16 random characters.',
    );
}
env.SUB_STORE_BACKEND_MERGE ||= 'true';

// The backend writes its store eagerly and crashes if the directory is missing,
// which is exactly what happens when the volume is absent or mounted somewhere
// else. Create it so a misconfigured volume degrades to "data is not persisted"
// instead of "the service will not boot".
fs.mkdirSync(env.SUB_STORE_DATA_BASE_PATH, { recursive: true });

require('./sub-store.bundle.js');
