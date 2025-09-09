import express from 'express';
import jwt from 'jsonwebtoken';

const router = express.Router();

function auth(req, res, next){
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ')? h.slice(7): null;
  if(!token) return res.status(401).json({ error: 'No autorizado' });
  try{
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; next();
  }catch{
    return res.status(401).json({ error: 'Token inválido' });
  }
}

router.get('/', auth, (req, res) => {
  const db = req.app.get('db');
  const list = db.orders.filter(o=>o.userEmail===req.user.email);
  res.json(list);
});

router.post('/', auth, (req, res) => {
  const db = req.app.get('db');
  const { items, totals, address, payment } = req.body;
  if(!Array.isArray(items) || !totals || !address || !payment){ return res.status(400).json({ error:'Datos inválidos' }); }
  const id = `ord_${Date.now()}`;
  const order = { id, createdAt: new Date().toISOString(), userEmail: req.user.email, items, totals, address, payment };
  db.orders.unshift(order);
  res.status(201).json(order);
});

export default router;
