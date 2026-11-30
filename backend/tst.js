require('dotenv').config()
const mongoose = require('mongoose')
const Categorie = require('./src/models/Categorie')
const BASE = 'http://localhost:' + (process.env.PORT || 3000)
const h = { 'Content-Type': 'application/json' }
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='

async function main() {
  await mongoose.connect(process.env.MONGODB_URI)
  const cat = await Categorie.findOne()
  await mongoose.disconnect()

  const l = await (await fetch(BASE + '/api/auth/login', {
    method: 'POST', headers: h,
    body: JSON.stringify({ email: 'mariem@isetch.tn', motDePasse: 'Etudiant123!' }),
  })).json()
  const auth = { Authorization: 'Bearer ' + l.token }

  const a = await (await fetch(BASE + '/api/announcements', {
    method: 'POST', headers: { ...h, ...auth },
    body: JSON.stringify({ titre: 'Test media', description: 'Annonce avec une image', date: '2026-12-01', categorie: String(cat._id) }),
  })).json()
  console.log('ANNONCE', a._id)

  const form = new FormData()
  form.append('medias', new Blob([Buffer.from(PNG, 'base64')], { type: 'image/png' }), 'test.png')
  const rm = await fetch(BASE + '/api/announcements/' + a._id + '/medias', { method: 'POST', headers: auth, body: form })
  const m = await rm.json()
  console.log('UPLOAD', rm.status, m)

  if (Array.isArray(m) && m[0]) {
    const rf = await fetch(BASE + m[0].url)
    console.log('FICHIER SERVI', rf.status)
  }

  const rc = await fetch(BASE + '/api/categories', { headers: auth })
  console.log('CATEGORIES', rc.status)
}
main().catch((e) => console.error(e))