const test = require('node:test');
const assert = require('node:assert');

const chemin = require.resolve('../src/repositories/categorieRepository');
let existante;
let creees;
let erreurCreation;
let liste;
require.cache[chemin] = {
  id: chemin, filename: chemin, loaded: true,
  exports: {
    lister: async () => liste,
    trouverParNom: async () => existante,
    creer: async (d) => {
      if (erreurCreation) throw erreurCreation;
      creees.push(d);
      return d;
    },
  },
};

const service = require('../src/services/categorieService');

test.beforeEach(() => {
  existante = null;
  creees = [];
  erreurCreation = null;
  liste = [];
});

test('creer : un nom valide crée la catégorie (espaces retirés)', async () => {
  await service.creer('  Sport  ');
  assert.deepStrictEqual(creees, [{ nom: 'Sport' }]);
});

test('creer : un nom vide donne 400', async () => {
  await assert.rejects(() => service.creer(''), { status: 400 });
  await assert.rejects(() => service.creer('   '), { status: 400 });
  await assert.rejects(() => service.creer(undefined), { status: 400 });
  assert.strictEqual(creees.length, 0);
});

test('creer : un nom trop court ou trop long donne 400', async () => {
  await assert.rejects(() => service.creer('a'), { status: 400 });
  await assert.rejects(() => service.creer('x'.repeat(51)), { status: 400 });
  assert.strictEqual(creees.length, 0);
});

test('creer : un nom déjà utilisé donne 409', async () => {
  existante = { nom: 'Sport' };
  await assert.rejects(() => service.creer('sport'), { status: 409 });
  assert.strictEqual(creees.length, 0);
});

test('creer : le doublon détecté par l\'index unique donne 409', async () => {
  erreurCreation = Object.assign(new Error('duplicate'), { code: 11000 });
  await assert.rejects(() => service.creer('Sport'), { status: 409 });
});

test('lister : renvoie seulement _id et nom', async () => {
  liste = [{ _id: 'a1', nom: 'Club', description: 'x' }, { _id: 'b2', nom: 'Sport' }];
  const res = await service.lister();
  assert.deepStrictEqual(res, [{ _id: 'a1', nom: 'Club' }, { _id: 'b2', nom: 'Sport' }]);
});