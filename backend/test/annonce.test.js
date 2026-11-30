// tests de Khadija (NF8) : npm test
const test = require('node:test')
const assert = require('node:assert')
const { verifierAnnonce } = require('../src/services/announcementService')

const bonne = {
  titre: 'Clés perdues',
  description: 'Trouvées hier au bloc B',
  date: '2026-12-01',
  categorie: '6afa13b9579133561c1bc96b',
}

test('US18 : une annonce correcte passe', () => {
  const r = verifierAnnonce(bonne)
  assert.strictEqual(r.titre, 'Clés perdues')
})

test('US18 : titre trop court refusé', () => {
  assert.throws(() => verifierAnnonce({ ...bonne, titre: 'ab' }), /titre/)
})

test('US18 : date obligatoire', () => {
  assert.throws(() => verifierAnnonce({ ...bonne, date: '' }), /date/)
})

test('US18 : catégorie invalide refusée', () => {
  assert.throws(() => verifierAnnonce({ ...bonne, categorie: 'abc' }), /catégorie/)
})