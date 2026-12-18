import { db } from '../src/lib/db';
import { hashPassword } from '../src/lib/auth';

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12) throw new Error('Set ADMIN_EMAIL and a unique ADMIN_PASSWORD of at least 12 characters');
  // Explicit provisioning only: never reset an existing account on a routine seed run.
  if (await db.user.findUnique({ where: { email } })) throw new Error('Account already exists; seed will not overwrite it');
  await db.user.create({ data: { email, name: 'Studio administrator', passwordHash: await hashPassword(password), role: 'admin' } });
}
main().catch(() => { console.error('Administrator provisioning failed'); process.exitCode = 1; }).finally(() => db.$disconnect());
