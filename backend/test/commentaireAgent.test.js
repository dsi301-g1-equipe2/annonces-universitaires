// US34 : test de la route POST /agent/commentaires/:id/supprimer
// on remplace le repository par un faux (meme methode que inscriptionService.test.js) : pas besoin de MongoDB
const test = require('node:test')
const assert = require('node:assert')
const express = require('express')

const chemin = require.resolve('../src/repositories/commentaireRepository')
let commentaire
let suppression
require.cache[chemin] = {
  id: chemin, filename: chemin, loaded: true,
  exports: {
    trouverParId: async () => commentaire,
    supprimerParAgent: async (id, agentId) => {
      suppression = { id, agentId }
      return { ...commentaire, masque: true, supprimePar: agentId, dateSuppression: new Date() }
    },
  },
}

// une petite appli avec la vraie route de l'agent, et un agent deja connecte
const app = express()
app.use(express.urlencoded({ extended: true }))
app.use((req, res, next) => { req.agent = { id: 'agent1' }; next() })
app.use('/agent', require('../src/routes/web/agent'))

const ID = '64b7f0c2a1b2c3d4e5f60718'
const ANNONCE = '64b7f0c2a1b2c3d4e5f60719'
let serveur
let url

test.before(() => new Promise((ok) => {
  serveur = app.listen(0, () => {
    url = 'http://127.0.0.1:' + serveur.address().port
    ok()
  })
}))
test.after(() => serveur.close())

const supprimer = (id) => fetch(url + '/agent/commentaires/' + id + '/supprimer', { method: 'POST', redirect: 'manual' })

test('supprimer : le commentaire est supprime par l agent et on revient sur l annonce', async () => {
  commentaire = { _id: ID, annonce: ANNONCE, masque: false }
  suppression = null
  const r = await supprimer(ID)
  assert.strictEqual(r.status, 302)
  assert.strictEqual(r.headers.get('location'), '/agent/annonces/' + ANNONCE)
  assert.deepStrictEqual(suppression, { id: ID, agentId: 'agent1' })
})

test('supprimer : un commentaire deja supprime donne 409', async () => {
  commentaire = { _id: ID, annonce: ANNONCE, masque: true }
  const r = await supprimer(ID)
  assert.strictEqual(r.status, 409)
})

test('supprimer : un commentaire inconnu donne 404', async () => {
  commentaire = null
  const r = await supprimer(ID)
  assert.strictEqual(r.status, 404)
})

test('supprimer : un identifiant invalide donne 400', async () => {
  const r = await supprimer('abc')
  assert.strictEqual(r.status, 400)
})
