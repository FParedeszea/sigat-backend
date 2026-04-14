// src/app.js
require('dotenv').config();
const express     = require('express');
const helmet      = require('helmet');
const cors        = require('cors');
const morgan      = require('morgan');
const rateLimit   = require('express-rate-limit');

const { testConnection } = require('./config/db');
const { errorHandler }   = require('./middlewares/error.middleware');

// Rutas
const authRoutes        = require('./routes/auth.routes');
const usuariosRoutes    = require('./routes/usuarios.routes');
const pacientesRoutes   = require('./routes/pacientes.routes');
const personalRoutes    = require('./routes/personal.routes');
const turnosRoutes      = require('./routes/turnos.routes');
const facturacionRoutes = require('./routes/facturacion.routes');
const finanzasRoutes    = require('./routes/finanzas.routes');
const dashboardRoutes   = require('./routes/dashboard.routes');
const marketingRoutes   = require('./routes/marketing.routes');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Seguridad ─────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Rate limiting: máx 100 req / 15 min por IP
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { ok: false, message: 'Demasiadas solicitudes. Intente más tarde.' },
}));

// Rate limiting más estricto para login
app.use('/api/auth/login', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { ok: false, message: 'Demasiados intentos de login. Intente en 15 minutos.' },
}));

// ── Parsers ───────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ── Rutas API ─────────────────────────────────────────────────
app.use('/api/auth',        authRoutes);
app.use('/api/usuarios',    usuariosRoutes);
app.use('/api/pacientes',   pacientesRoutes);
app.use('/api/personal',    personalRoutes);
app.use('/api/turnos',      turnosRoutes);
app.use('/api/facturacion', facturacionRoutes);
app.use('/api/finanzas',    finanzasRoutes);
app.use('/api/dashboard',   dashboardRoutes);
app.use('/api/marketing',   marketingRoutes);

// ── Health check ──────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ ok: true, service: 'SIGAT API', timestamp: new Date().toISOString() });
});

// ── 404 ───────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ ok: false, message: `Ruta ${req.method} ${req.path} no encontrada` });
});

// ── Error handler global ──────────────────────────────────────
app.use(errorHandler);

// ── Iniciar servidor ──────────────────────────────────────────
async function start() {
  await testConnection();
  app.listen(PORT, () => {
    console.log(`🚀 SIGAT Backend corriendo en http://localhost:${PORT}`);
    console.log(`📋 Entorno: ${process.env.NODE_ENV || 'development'}`);
  });
}

start();
