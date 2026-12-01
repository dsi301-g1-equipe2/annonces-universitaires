const router = require('express').Router();
const authApi = require('../../middlewares/authApi');
const categorieService = require('../../services/categorieService');

router.get('/', authApi, async (req, res) => {
  res.json(await categorieService.lister());
});

module.exports = router;