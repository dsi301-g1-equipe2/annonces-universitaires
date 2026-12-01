const test = require('node:test');
const assert = require('node:assert');

const chemin = require.resolve('../src/repositories/etudiantRepository');
let etudiant;
let derniereDecision;
require.cache[chemin] = {
    id: chemin, filename: chemin, loaded: true,
    exports: {
        trouverParId: async () => etudiant,
        enregistrerDecision: async (e, statut, motif, agentId) => {
            derniereDecision = { statut, motif, agentId };
        },
    },
};

const service = require('../src/services/inscriptionService');
const ID = '64b7f0c2a1b2c3d4e5f60718';

test.beforeEach(() => {
    derniereDecision = undefined;
});

// US10 : valider

test('valider : un étudiant en attente devient ACTIF', async () => {
    etudiant = { statut: 'EN_ATTENTE' };
    await service.valider(ID, 'agent1');
    assert.strictEqual(derniereDecision.statut, 'ACTIF');
    assert.strictEqual(derniereDecision.agentId, 'agent1');
});

test('valider : une inscription déjà traitée donne 409', async () => {
    etudiant = { statut: 'ACTIF' };
    await assert.rejects(() => service.valider(ID, 'agent1'), { status: 409 });
});

test('valider : un étudiant inconnu donne 404', async () => {
    etudiant = null;
    await assert.rejects(() => service.valider(ID, 'agent1'), { status: 404 });
});

//US11 : refuser

test('refuser : un étudiant en attente devient REFUSE avec le motif', async () => {
    etudiant = { statut: 'EN_ATTENTE' };
    await service.refuser(ID, '  Carte étudiante illisible  ', 'agent1');
    assert.strictEqual(derniereDecision.statut, 'REFUSE');
    assert.strictEqual(derniereDecision.motif, 'Carte étudiante illisible');
    assert.strictEqual(derniereDecision.agentId, 'agent1');
});

test('refuser : un motif vide donne 400 et rien n\'est enregistré', async () => {
    etudiant = { statut: 'EN_ATTENTE' };
    await assert.rejects(() => service.refuser(ID, '', 'agent1'), { status: 400 });
    await assert.rejects(() => service.refuser(ID, '     ', 'agent1'), { status: 400 });
    await assert.rejects(() => service.refuser(ID, undefined, 'agent1'), { status: 400 });
    assert.strictEqual(derniereDecision, undefined);
});

test('refuser : un motif trop court ou trop long donne 400', async () => {
    etudiant = { statut: 'EN_ATTENTE' };
    await assert.rejects(() => service.refuser(ID, 'abc', 'agent1'), { status: 400 });
    await assert.rejects(() => service.refuser(ID, 'x'.repeat(301), 'agent1'), { status: 400 });
    assert.strictEqual(derniereDecision, undefined);
});

test('refuser : une inscription déjà traitée donne 409', async () => {
    etudiant = { statut: 'REFUSE' };
    await assert.rejects(() => service.refuser(ID, 'Carte illisible', 'agent1'), { status: 409 });
    assert.strictEqual(derniereDecision, undefined);
});

test('refuser : un étudiant inconnu donne 404', async () => {
    etudiant = null;
    await assert.rejects(() => service.refuser(ID, 'Carte illisible', 'agent1'), { status: 404 });
});

test('refuser : un identifiant invalide donne 404', async () => {
    await assert.rejects(() => service.refuser('pas-un-id', 'Carte illisible', 'agent1'), { status: 404 });
});