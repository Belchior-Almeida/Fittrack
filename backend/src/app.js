require('dotenv').config();
const express = require('express');
const cors = require('cors');

const biometriaRoutes = require('./routes/biometria.routes');
const gpsRoutes = require('./routes/gps.routes');
const statusRoutes = require('./routes/status.routes');
const alertaRoutes = require('./routes/alerta.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/biometria', biometriaRoutes);
app.use('/api/gps', gpsRoutes);
app.use('/api/status', statusRoutes);
app.use('/api/alerta', alertaRoutes);

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`FitTrack backend local rodando na porta ${PORT}`);
  console.log(`Proxiando API da EC2: ${process.env.EC2_API_URL}`);
});
