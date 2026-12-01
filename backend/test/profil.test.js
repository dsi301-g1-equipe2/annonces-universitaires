const { test, before } = require('node:test');
const assert = require('node:assert');

const BASE = process.env.API_URL || 'http://localhost:3000/api';
let headers;
let original;

before(async () => {
  const r = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: process.env.TEST_EMAIL, motDePasse: process.env.TEST_PASSWORD }),
  });
  assert.equal(r.status, 200, 'login de test impossible (étudiant ACTIF requis)');
  const body = await r.json();
  headers = { Authorization: `Bearer ${body.token}`, 'Content-Type': 'application/json' };
  original = body.etudiant;
});

test('PUT /me sans token : 401', async () => {
  const r = await fetch(`${BASE}/me`, { method: 'PUT' });
  assert.equal(r.status, 401);
});

test('PUT /me avec un nom trop court : 400', async () => {
  const r = await fetch(`${BASE}/me`, {
    method: 'PUT', headers, body: JSON.stringify({ nom: 'A', prenom: 'Test' }),
  });
  assert.equal(r.status, 400);
});

test('PUT /me : modifie nom et prénom, mais pas l’e-mail', async () => {
  const r = await fetch(`${BASE}/me`, {
    method: 'PUT', headers,
    body: JSON.stringify({ nom: 'Nouveau-Nom', prenom: 'Prénom', emailInstitutionnel: 'hack@isetch.tn' }),
  });
  const body = await r.json();
  assert.equal(r.status, 200);
  assert.equal(body.etudiant.nom, 'Nouveau-Nom');
  assert.equal(body.etudiant.emailInstitutionnel, original.emailInstitutionnel);

  // on remet les valeurs d'origine
  await fetch(`${BASE}/me`, {
    method: 'PUT', headers, body: JSON.stringify({ nom: original.nom, prenom: original.prenom }),
  });
});

test('PUT /me/password avec un mauvais ancien mot de passe : 400', async () => {
  const r = await fetch(`${BASE}/me/password`, {
    method: 'PUT', headers,
    body: JSON.stringify({ ancienMotDePasse: 'mauvais-mot-de-passe', nouveauMotDePasse: 'NouveauMdp123!' }),
  });
  assert.equal(r.status, 400);
});

test('PUT /me/password avec un nouveau mot de passe trop court : 400', async () => {
  const r = await fetch(`${BASE}/me/password`, {
    method: 'PUT', headers,
    body: JSON.stringify({ ancienMotDePasse: process.env.TEST_PASSWORD, nouveauMotDePasse: 'court' }),
  });
  assert.equal(r.status, 400);
});

test('POST /me/photo sans fichier : 400', async () => {
  const r = await fetch(`${BASE}/me/photo`, {
    method: 'POST', headers: { Authorization: headers.Authorization },
  });
  assert.equal(r.status, 400);
});
