const test = require('node:test');
const assert = require('node:assert');

const chemin = require.resolve('../src/repositories/etudiantRepository');
let etudiant;
let derniereDecision;
require.cache[chemin] = {
  id: chemin, filename: chemin, loaded: true,
  exports: {
    trouverParId: async () => etudiant,
    enregistrerDecision: async (e, statut) => { derniereDecision = statut; },
  },
};

const service = require('../src/services/inscriptionService');
const ID = '64b7f0c2a1b2c3d4e5f60718';

test('valider : un étudiant en attente devient ACTIF', async () => {
  etudiant = { statut: 'EN_ATTENTE' };
  await service.valider(ID, 'agent1');
  assert.strictEqual(derniereDecision, 'ACTIF');
});

test('valider : une inscription déjà traitée donne 409', async () => {
  etudiant = { statut: 'ACTIF' };
  await assert.rejects(() => service.valider(ID, 'agent1'), { status: 409 });
});

test('valider : un étudiant inconnu donne 404', async () => {
  etudiant = null;
  await assert.rejects(() => service.valider(ID, 'agent1'), { status: 404 });
});