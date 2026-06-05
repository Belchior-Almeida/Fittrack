const express = require('express');
const { getGps } = require('../services/gps.service');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const dados = await getGps();
    res.json(dados);
  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
});

router.get('/ultimo', async (req, res) => {
  try {
    const dados = await getGps();
    res.json(dados[0] ?? null);
  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
});

module.exports = router;
