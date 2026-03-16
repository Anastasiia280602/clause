import { execSync } from 'node:child_process';

const PSQL_PREFIX = "docker exec infra-postgres-1 psql -U clause -d clause";

function runSql(sql: string): string {
  // Use single quotes for the SQL to avoid shell double-quote issues
  return execSync(`${PSQL_PREFIX} -t -A -c '${sql.replace(/'/g, "'\\''")}'`).toString().trim();
}

function execSql(sql: string): void {
  execSync(`${PSQL_PREFIX} -c '${sql.replace(/'/g, "'\\''")}'`);
}

/**
 * Get the latest OTP code from the verification table for a given email.
 */
export function getOtpFromDb(email: string, maxRetries = 10): string {
  // Better Auth emailOTP stores identifier as "email-verification-otp-{email}"
  // and value as "OTP:counter" (e.g. "339053:1")
  for (let i = 0; i < maxRetries; i++) {
    const result = runSql(
      `SELECT value FROM verification WHERE identifier LIKE '%${email}' ORDER BY created_at DESC LIMIT 1;`,
    );
    if (result) {
      // Extract OTP from "OTP:counter" format
      return result.split(':')[0];
    }
    // Wait 500ms before retrying
    execSync('sleep 0.5');
  }
  throw new Error(`OTP not found in DB for ${email} after ${maxRetries} retries`);
}

/**
 * Delete a test user and all related data (cascades via FK).
 */
export function cleanupTestUser(email: string): void {
  try {
    execSql(`DELETE FROM "user" WHERE email = '${email}';`);
  } catch {
    // User may not exist — that's fine
  }
}

/**
 * Delete verification entries for a given email.
 */
export function cleanupVerification(email: string): void {
  try {
    execSql(`DELETE FROM verification WHERE identifier LIKE '%${email}';`);
  } catch {
    // May not exist
  }
}

/**
 * Check if user exists in DB.
 */
export function userExistsInDb(email: string): boolean {
  const result = runSql(`SELECT count(*) FROM "user" WHERE email = '${email}';`);
  return Number.parseInt(result, 10) > 0;
}

/**
 * Check if user's email is verified.
 */
export function isEmailVerified(email: string): boolean {
  const result = runSql(`SELECT email_verified FROM "user" WHERE email = '${email}';`);
  return result === 't' || result === 'true';
}
