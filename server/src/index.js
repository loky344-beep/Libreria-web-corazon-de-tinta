import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bodyParser from 'body-parser';
import path from 'path';
import { fileURLToPath } from 'url';

import authRouter from './routes/auth.js';
import catalogRouter from './routes/catalog.js';
import ordersRouter from './routes/orders.js';
import paymentsRouter from './routes/payments.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || `http://localhost:${PORT}`;

app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(bodyParser.json());

// In-memory DB (sustituir por DB real en producción)
const db = {
  users: [], // {id, name, email, passwordHash}
  books: [],
  categories: [],
  orders: [] // {id, userEmail, items, totals, address, payment: {status, sessionId}}
};
app.set('db', db);

// Seed básico de categorías y libros
import { seed } from './seed.js';
seed(db);

// Rutas API
app.use('/api/auth', authRouter);
app.use('/api/catalog', catalogRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/payments', paymentsRouter);

// Servir frontend (carpeta libreria-web)
const frontendPath = path.resolve(__dirname, '../../libreria-web');
app.use(express.static(frontendPath));
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
