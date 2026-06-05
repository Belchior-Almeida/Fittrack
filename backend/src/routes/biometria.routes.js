const express = require('express');
const { getBiometria } = require('../services/biometria.service');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const dados = await getBiometria();
    res.json(dados);
  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
});

router.get('/ultima', async (req, res) => {
  try {
    const dados = await getBiometria();
    res.json(dados[0] ?? null);
  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
});

module.exports = router;
