import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ENV_PATH = path.resolve(__dirname, '../.env');

let cachedSecret = null;

/**
 * Returns the JWT signing secret.
 * - Uses JWT_SECRET from the environment when set.
 * - Otherwise generates a cryptographically random secret once and persists it
 *   to server/.env so tokens survive restarts. Never falls back to a
 *   hardcoded public value (that would let anyone forge valid tokens).
 */
export function getJwtSecret() {
  if (cachedSecret) return cachedSecret;

  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 32) {
    cachedSecret = process.env.JWT_SECRET;
    return cachedSecret;
  }

  // Try to reuse a previously auto-generated secret from server/.env
  try {
    if (fs.existsSync(ENV_PATH)) {
      const envContent = fs.readFileSync(ENV_PATH, 'utf8');
      const match = envContent.match(/^JWT_SECRET=(.+)$/m);
      if (match && match[1].trim().length >= 32) {
        cachedSecret = match[1].trim();
        return cachedSecret;
      }
    }
  } catch (e) {
    // fall through to generation
  }

  // Generate + persist a fresh secret
  const fresh = crypto.randomBytes(48).toString('hex');
  try {
    const needsNewline = fs.existsSync(ENV_PATH) && !fs.readFileSync(ENV_PATH, 'utf8').endsWith('\n');
    fs.appendFileSync(ENV_PATH, `${needsNewline ? '\n' : ''}JWT_SECRET=${fresh}\n`);
    console.log('[Aarthik] Generated a unique JWT_SECRET and saved it to server/.env — keep that file private.');
  } catch (e) {
    console.warn('[Aarthik] Could not persist JWT_SECRET to server/.env; using an in-memory secret (tokens reset on restart).');
  }
  cachedSecret = fresh;
  return cachedSecret;
}

export function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}
