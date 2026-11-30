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

test('catégorie invalide : 400', async () => {
  const r = await fetch(`${BASE}/announcements?categorie=abc`, { headers });
  assert.equal(r.status, 400);
});

test('catégorie sans annonce : liste vide', async () => {
  const r = await fetch(`${BASE}/announcements?categorie=000000000000000000000000`, { headers });
  const body = await r.json();
  assert.equal(r.status, 200);
  assert.deepEqual(body.items, []);
  assert.equal(body.total, 0);
});

test('le filtre ne renvoie que la catégorie demandée', async (t) => {
  const tout = await (await fetch(`${BASE}/announcements`, { headers })).json();
  if (!tout.items.length) return t.skip('aucune annonce publiée');
  const cat = tout.items[0].categorie._id;
  const filtre = await (await fetch(`${BASE}/announcements?categorie=${cat}`, { headers })).json();
  assert.ok(filtre.items.length > 0);
  assert.ok(filtre.items.every((a) => a.categorie._id === cat));
});