import express from 'express';
import Stripe from 'stripe';

const router = express.Router();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

router.post('/create-checkout-session', async (req, res) => {
  try{
    const { items, successUrl, cancelUrl } = req.body;
    if(!Array.isArray(items) || !items.length) return res.status(400).json({ error:'Items inválidos' });

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: items.map(i=>({
        price_data: {
          currency: process.env.CURRENCY || 'usd',
          product_data: { name: i.title },
          unit_amount: i.price,
        },
        quantity: i.qty,
      })),
      success_url: successUrl + '?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: cancelUrl,
    });

    res.json({ id: session.id, url: session.url });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'No se pudo crear la sesión de pago' });
  }
});

router.get('/session/:id', async (req, res) => {
  try{
    const session = await stripe.checkout.sessions.retrieve(req.params.id);
    res.json(session);
  }catch(err){
    res.status(404).json({ error: 'Sesión no encontrada' });
  }
});

export default router;
