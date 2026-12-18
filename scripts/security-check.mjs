import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { createHash, webcrypto } from 'node:crypto';
import * as jose from 'jose';
function load(file, dependencies = {}) {
  const exports = {};
  const source = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(source, { exports, require: name => { if (!(name in dependencies)) throw new Error(`Unexpected dependency ${name}`); return dependencies[name]; }, crypto: webcrypto, TextEncoder, TextDecoder, Uint8Array, URL, process, console });
  return exports;
}
const json = { NextResponse: { json: (body, options = {}) => ({ body, status: options.status ?? 200 }) } };
(async () => {
  let sessionCookie;
  let accountRole = 'admin';
  const auth = load('src/lib/auth.ts', {
    jose,
    'node:crypto': { createHash },
    'next/headers': { cookies: async () => ({ get: () => sessionCookie ? { value: sessionCookie } : undefined }) },
    '@/lib/db': { db: { user: { findUnique: async () => ({ role: accountRole, email: 'admin@example.invalid' }) } } },
  });
  const first = await auth.hashPassword('long test password');
  const second = await auth.hashPassword('long test password');
  assert.notEqual(first, second, 'Passwords must use unique salts');
  assert.equal(await auth.verifyPassword('long test password', first), true);
  assert.equal(await auth.verifyPassword('wrong password', first), false);
  assert.equal(await auth.verifyPassword('long test password', 'legacy-sha256'), false);
  assert.equal(await auth.verifyPassword('x', 'pbkdf2$1$bad$bad'), false);
  const priorKey = process.env.JWT_SECRET;
  try {
    process.env.JWT_SECRET = webcrypto.randomUUID() + webcrypto.randomUUID();
    sessionCookie = await auth.signToken({ userId: 'admin-1', email: 'admin@example.invalid', role: 'admin' });
    assert.equal((await auth.getSession()).role, 'admin');
    accountRole = 'user';
    assert.equal(await auth.getSession(), null, 'A removed admin role must take effect for existing sessions');
    process.env.JWT_SECRET = 'replace-with-at-least-32-random-characters';
    assert.equal(await auth.verifyToken(sessionCookie), null, 'The former template key must fail closed');
    await assert.rejects(auth.signToken({ userId: 'admin-1', email: 'admin@example.invalid', role: 'admin' }), /must be rotated/);
    process.env.JWT_SECRET = 'too short';
    assert.equal(await auth.verifyToken(sessionCookie), null, 'Invalid signing configuration must fail closed');
  } finally {
    if (priorKey === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = priorKey;
  }

  const checkedPasswords = [];
  const { configuredDatabaseUrl } = load('src/lib/database-url.ts', {
    'node:crypto': {
      createHash: algorithm => ({
        update: value => {
          checkedPasswords.push(value);
          return createHash(algorithm).update(value);
        },
      }),
    },
  });
  const previousUrl = process.env.DATABASE_URL;
  const previousPassword = process.env.PGPASSWORD;
  try {
    delete process.env.DATABASE_URL;
    assert.equal(configuredDatabaseUrl(), undefined);
    process.env.DATABASE_URL = 'postgresql://app:encoded%40password@localhost/test?password=override';
    assert.equal(configuredDatabaseUrl(), process.env.DATABASE_URL);
    assert.deepEqual(checkedPasswords, ['encoded@password', 'override']);
    process.env.DATABASE_URL = 'postgresql://app@localhost/test';
    process.env.PGPASSWORD = 'runtime-password';
    assert.equal(configuredDatabaseUrl(), process.env.DATABASE_URL);
    assert.equal(checkedPasswords.at(-1), 'runtime-password');
  } finally {
    if (previousUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = previousUrl;
    if (previousPassword === undefined) delete process.env.PGPASSWORD;
    else process.env.PGPASSWORD = previousPassword;
  }

  const { readJson, requestBodyError } = load('src/lib/request-body.ts', { 'next/server': json });
  const request = (body, type = 'application/json') => new Request('http://localhost', {
    method: 'POST', headers: { 'Content-Type': type }, body,
  });
  assert.equal((await readJson(request('{"message":"Hello"}'))).message, 'Hello');
  const rejectsWith = async (input, status) => assert.rejects(readJson(input), error => requestBodyError(error)?.status === status);
  await rejectsWith(request('{'), 400);
  await rejectsWith(request('{}', 'text/plain'), 415);
  await rejectsWith(request('x'.repeat(65 * 1024)), 413);

  const projectUrl = load('src/lib/project-url.ts');
  assert.equal(projectUrl.isProjectUrl('https://example.invalid/project'), true);
  assert.equal(projectUrl.isProjectUrl('mailto:studio@example.invalid'), false);
  assert.equal(projectUrl.isProjectUrl('https://account:password@example.invalid/'), false);

  let session = null;
  const dependencies = { 'next/server': json, '@/lib/auth': { getSession: async () => session } };
  const pay = load('src/app/api/portal/pay/route.ts', dependencies);
  assert.equal((await pay.POST()).status, 401);
  session = { userId: 'client-a', role: 'user' };
  assert.equal((await pay.POST()).status, 503, 'Payment endpoint must never simulate settlement');
  let query;
  let fail = false;
  const portal = load('src/app/api/portal/projects/route.ts', { ...dependencies, '@/lib/project-url': projectUrl, '@/lib/db': { db: { project: { findMany: async input => { query = input; if (fail) throw Error('offline'); return []; } } } } });
  assert.equal((await portal.GET()).body.projects.length, 0, 'Empty accounts must not receive demo invoices');
  assert.equal(query.where.userId, 'client-a', 'Project reads must be scoped to the signed-in owner');
  fail = true;
  assert.equal((await portal.GET()).status, 503, 'Database outages must be visible');
  session = null;
  assert.equal((await portal.GET()).status, 401);
  console.log('Security regression checks passed');
})().catch(error => { console.error(error); process.exitCode = 1; });
