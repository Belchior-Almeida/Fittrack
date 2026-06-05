const express = require('express');

const EC2_URL = process.env.EC2_API_URL;

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const response = await fetch(`${EC2_URL}/api/status`);
    if (!response.ok) throw new Error(`Status ${response.status}`);
    const dados = await response.json();
    res.json(dados);
  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
});

module.exports = router;
