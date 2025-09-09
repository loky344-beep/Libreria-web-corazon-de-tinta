import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

const router = express.Router();

const genToken = (payload) => jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

router.post('/register', async (req, res) => {
  const db = req.app.get('db');
  const { name, email, password } = req.body;
  if(!name || !email || !password || password.length < 6){ return res.status(400).json({ error: 'Datos inválidos' }); }
  const exists = db.users.find(u=>u.email===email.toLowerCase());
  if(exists) return res.status(409).json({ error: 'El correo ya está registrado' });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = { id: `u_${Date.now()}`, name, email: email.toLowerCase(), passwordHash };
  db.users.push(user);
  const token = genToken({ sub: user.id, email: user.email, name: user.name });
  res.json({ token, user: { email: user.email, name: user.name } });
});

router.post('/login', async (req, res) => {
  const db = req.app.get('db');
  const { email, password } = req.body;
  const user = db.users.find(u=>u.email===String(email).toLowerCase());
  if(!user) return res.status(401).json({ error: 'Credenciales inválidas' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if(!ok) return res.status(401).json({ error: 'Credenciales inválidas' });
  const token = genToken({ sub: user.id, email: user.email, name: user.name });
  res.json({ token, user: { email: user.email, name: user.name } });
});

export default router;
