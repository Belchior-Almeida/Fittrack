const express = require('express');
const { getBiometria } = require('../services/biometria.service');

const LIMITE_FADIGA = 180;

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const dados = await getBiometria();
    const ultima = dados[0];

    if (!ultima) {
      return res.json({ alerta: false, mensagem: 'Sem leituras disponíveis.' });
    }

    const emFadiga = ultima.freq_cardiaca >= LIMITE_FADIGA;
    return res.json({
      alerta: emFadiga,
      mensagem: emFadiga
        ? `Alerta de fadiga: frequência cardíaca elevada (${ultima.freq_cardiaca} bpm).`
        : `Frequência cardíaca normal (${ultima.freq_cardiaca} bpm).`
    });
  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
});

module.exports = router;
