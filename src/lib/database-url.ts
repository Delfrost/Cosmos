import { createHash } from 'node:crypto';

// Fingerprint of the database password previously committed to this repository.
const exposedPassword = '386c0b143d084a040074be78cbe82635e2e0750b6e8cb114c26276bb6d3b4d54';

export function configuredDatabaseUrl(): string | undefined {
  const value = process.env.DATABASE_URL;
  if (!value) return undefined;

  let passwords: string[];
  try {
    // node-postgres also accepts Unix-socket paths and URLs with an empty host.
    const url = new URL(value.replace('@/', '@localhost/'), 'postgresql://localhost');
    passwords = [decodeURIComponent(url.password), ...url.searchParams.getAll('password')].filter(Boolean);
  } catch {
    throw new Error('DATABASE_URL contains an invalid connection string');
  }

  if (!passwords.length && process.env.PGPASSWORD) passwords.push(process.env.PGPASSWORD);
  if (passwords.some(password => createHash('sha256').update(password).digest('hex') === exposedPassword)) {
    throw new Error('The database password was exposed. Rotate it before configuring DATABASE_URL.');
  }
  return value;
}
