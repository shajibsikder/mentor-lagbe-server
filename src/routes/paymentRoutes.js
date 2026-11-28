const express = require('express');
const Stripe = require('stripe');
const User = require('../models/User');
const Payment = require('../models/Payment');
const { verifyToken } = require('../middlewares/auth');

const router = express.Router();

function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) return null;
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}

// POST /api/payments/create-checkout-session
router.post('/create-checkout-session', verifyToken, async (req, res) => {
  try {
    const { planType } = req.body; // 'tutor_pro' ($15) or 'student_pro' ($10)
    const isTutor = req.user.role === 'tutor' || planType === 'tutor_pro';
    const amount = isTutor ? 15 : 10;
    const planName = isTutor ? 'Pro Tutor Plan' : 'Pro Student Plan';
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';

    const stripe = getStripe();
    if (!stripe) {
      return res.status(400).json({
        message: 'Stripe secret key is not configured on the server (.env)',
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      customer_email: req.user.email,
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `MentorLagbe — ${planName}`,
              description: isTutor
                ? 'Unlimited tuition posts & verified tutor badge'
                : 'Priority booking & unlimited saved tuitions',
            },
            unit_amount: amount * 100,
          },
          quantity: 1,
        },
      ],
      metadata: {
        userId: req.user._id.toString(),
        userEmail: req.user.email,
        userName: req.user.name,
        userRole: req.user.role,
        planName,
        amount: String(amount),
      },
      success_url: `${clientUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl}/payment/cancel`,
    });

    res.json({ url: session.url, sessionId: session.id });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to create checkout session' });
  }
});

// POST /api/payments/verify-session
router.post('/verify-session', verifyToken, async (req, res) => {
  try {
    const { sessionId } = req.body;
    const stripe = getStripe();
    if (!stripe || !sessionId) {
      return res.status(400).json({ message: 'Invalid session verification request' });
    }

    const existing = await Payment.findOne({ stripeSessionId: sessionId });
    if (existing) {
      const user = await User.findById(req.user._id);
      return res.json({ payment: existing, user, message: 'Payment already verified' });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== 'paid') {
      return res.status(400).json({ message: 'Payment not completed yet' });
    }

    const amount = Number(session.metadata?.amount || session.amount_total / 100);
    const planName = session.metadata?.planName || 'Pro Plan';

    const payment = await Payment.create({
      userEmail: req.user.email,
      userName: req.user.name,
      userRole: req.user.role,
      planName,
      amount,
      currency: (session.currency || 'usd').toUpperCase(),
      transactionId: session.payment_intent || session.id,
      stripeSessionId: session.id,
      paymentStatus: 'paid',
    });

    const user = await User.findByIdAndUpdate(req.user._id, { plan: 'pro' }, { new: true });
    res.json({ payment, user, message: 'Upgraded to Pro successfully!' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to verify payment session' });
  }
});

// POST /api/payments/webhook - Stripe Webhook handler
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const stripe = getStripe();
    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!stripe || !webhookSecret || !sig) {
      return res.status(400).json({ message: 'Webhook configuration missing' });
    }

    const event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const existing = await Payment.findOne({ stripeSessionId: session.id });
      if (!existing && session.metadata?.userEmail) {
        await Payment.create({
          userEmail: session.metadata.userEmail,
          userName: session.metadata.userName || 'MentorLagbe User',
          userRole: session.metadata.userRole || 'student',
          planName: session.metadata.planName || 'Pro Plan',
          amount: Number(session.metadata.amount || session.amount_total / 100),
          currency: (session.currency || 'usd').toUpperCase(),
          transactionId: session.payment_intent || session.id,
          stripeSessionId: session.id,
          paymentStatus: 'paid',
        });
        await User.findOneAndUpdate(
          { email: session.metadata.userEmail.toLowerCase() },
          { plan: 'pro' }
        );
      }
    }
    res.json({ received: true });
  } catch (error) {
    res.status(400).json({ message: `Webhook Error: ${error.message}` });
  }
});

module.exports = router;
