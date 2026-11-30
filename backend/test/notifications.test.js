const { test, before } = require('node:test');
const assert = require('node:assert');

const BASE = process.env.API_URL || 'http://localhost:3000/api';
let headers;

before(async () => {
  const r = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: process.env.TEST_EMAIL, motDePasse: process.env.TEST_PASSWORD }),
  });
  assert.equal(r.status, 200, 'login de test impossible (étudiant ACTIF requis)');
  headers = { Authorization: `Bearer ${(await r.json()).token}` };
});

test('GET /notifications sans token : 401', async () => {
  const r = await fetch(`${BASE}/notifications`);
  assert.equal(r.status, 401);
});

test('GET /notifications : { items, nonLues }', async () => {
  const r = await fetch(`${BASE}/notifications`, { headers });
  const body = await r.json();
  assert.equal(r.status, 200);
  assert.ok(Array.isArray(body.items));
  assert.equal(typeof body.nonLues, 'number');
});

test('PATCH /notifications/:id/lue avec un id inconnu : 404', async () => {
  const r = await fetch(`${BASE}/notifications/000000000000000000000000/lue`, {
    method: 'PATCH',
    headers,
  });
  assert.equal(r.status, 404);
});