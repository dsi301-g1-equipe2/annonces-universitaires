const router = require('express').Router();
const authApi = require('../../middlewares/authApi');
const Category = require('../../models/Categorie');

router.get('/', authApi, async (req, res) => {
  res.json({ items: await Category.find().sort({ nom: 1 }).select('nom') });
});

module.exports = router;