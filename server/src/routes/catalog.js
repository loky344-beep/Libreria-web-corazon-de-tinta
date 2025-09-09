import express from 'express';

const router = express.Router();

router.get('/categories', (req, res) => {
  const db = req.app.get('db');
  res.json(db.categories);
});

router.get('/books', (req, res) => {
  const db = req.app.get('db');
  res.json(db.books);
});

export default router;
