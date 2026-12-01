const { test, beforeEach } = require('node:test');
const assert = require('node:assert');

const repo = require('../src/repositories/notificationRepository');
const service = require('../src/services/notificationService');

let appels;
beforeEach(() => {
  appels = [];
  repo.creer = async (donnees) => {
    appels.push(donnees);
    return donnees;
  };
});

const annonce = { _id: 'ann1', titre: 'Cours de maths', auteur: 'etu1' };

test("pas de notification pour son propre commentaire", async () => {
  await service.notifierNouveauCommentaire(annonce, { _id: 'etu1', prenom: 'Ali', nom: 'Test' });
  assert.equal(appels.length, 0);
});

test("l'auteur est notifié du commentaire d'un autre, avec le lien", async () => {
  await service.notifierNouveauCommentaire(annonce, { _id: 'etu2', prenom: 'Sana', nom: 'Test' });
  assert.equal(appels.length, 1);
  assert.equal(appels[0].destinataire, 'etu1');
  assert.equal(appels[0].type, 'NOUVEAU_COMMENTAIRE');
  assert.match(appels[0].message, /\/annonces\/ann1/);
});

test("fonctionne aussi quand l'auteur est peuplé", async () => {
  await service.notifierNouveauCommentaire(
    { ...annonce, auteur: { _id: 'etu1', prenom: 'Ali', nom: 'Test' } },
    { _id: 'etu1', prenom: 'Ali', nom: 'Test' },
  );
  assert.equal(appels.length, 0);
});