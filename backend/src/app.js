require('dotenv').config();
const express = require('express');
const cors    = require('cors');

const biometriaRoutes = require('./routes/biometria.routes');
const gpsRoutes       = require('./routes/gps.routes');
const statusRoutes    = require('./routes/status.routes');
const alertaRoutes    = require('./routes/alerta.routes');

const app = express();
app.use(cors());

const EC2 = process.env.EC2_API_URL;

// Proxy pass-through para rotas novas (GET)
// Deve vir ANTES do express.json() para não consumir o body em uploads
async function proxyGet(path, req, res) {
  try {
    const { default: fetch } = await import('node-fetch');
    const r = await fetch(`${EC2}${path}`);
    const data = await r.json();
    res.status(r.status).json(data);
  } catch (e) {
    res.status(500).json({ erro: e.message });
  }
}

app.get('/api/atletas',  (req, res) => proxyGet('/api/atletas', req, res));
app.get('/api/equipes',  (req, res) => proxyGet('/api/equipes', req, res));
app.get('/api/tecnicos', (req, res) => proxyGet('/api/tecnicos', req, res));
app.get('/api/treinos',  (req, res) => proxyGet('/api/treinos', req, res));

// S3 — GET routes
app.get('/api/s3/arquivos', (req, res) => proxyGet('/api/s3/arquivos', req, res));

app.get('/api/s3/gpx/:treino_id', async (req, res) => {
  try {
    const { default: fetch } = await import('node-fetch');
    const r = await fetch(`${EC2}/api/s3/gpx/${req.params.treino_id}`);
    res.setHeader('Content-Type', 'application/gpx+xml');
    res.setHeader('Content-Disposition', `attachment; filename="treino-${req.params.treino_id}.gpx"`);
    r.body.pipe(res);
  } catch (e) {
    res.status(500).json({ erro: e.message });
  }
});

// S3 — POST routes (upload de arquivos)
// Usam multer para receber o arquivo e reenviam para a EC2
const multer   = require('multer');
const FormData = require('form-data');
const upload   = multer({ storage: multer.memoryStorage() });

app.post('/api/s3/video', upload.single('video'), async (req, res) => {
  try {
    const { default: fetch } = await import('node-fetch');
    const fd = new FormData();
    fd.append('video', req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });
    if (req.body.treino_id) fd.append('treino_id', req.body.treino_id);
    const r = await fetch(`${EC2}/api/s3/video`, { method: 'POST', body: fd, headers: fd.getHeaders() });
    res.status(r.status).json(await r.json());
  } catch (e) {
    res.status(500).json({ erro: e.message });
  }
});

app.post('/api/s3/planilha', upload.single('planilha'), async (req, res) => {
  try {
    const { default: fetch } = await import('node-fetch');
    const fd = new FormData();
    fd.append('planilha', req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });
    const r = await fetch(`${EC2}/api/s3/planilha`, { method: 'POST', body: fd, headers: fd.getHeaders() });
    res.status(r.status).json(await r.json());
  } catch (e) {
    res.status(500).json({ erro: e.message });
  }
});

// Body parsing para rotas existentes
app.use(express.json());

app.use('/api/biometria', biometriaRoutes);
app.use('/api/gps',       gpsRoutes);
app.use('/api/status',    statusRoutes);
app.use('/api/alerta',    alertaRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`FitTrack backend local rodando na porta ${PORT}`);
  console.log(`Proxiando API da EC2: ${process.env.EC2_API_URL}`);
});
