// server.js
// This is the "brain" of your app. It runs on your computer (or a hosting site later)
// and handles: sign-in, saving customer requests, negotiation, and sending emails.

require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const DB_FILE = path.join(__dirname, 'db.json');

// ---- Simple "database" using a JSON file (good for beginners, upgrade later) ----
function loadData() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ requests: [] }, null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_FILE));
}
function saveData(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// ---- Negotiation logic ----
// Customer offers a price. We only accept if it's between MIN and MAX.
const MIN_PRICE = 350;
const MAX_PRICE = 500;
const BUILD_COST = 300;

function negotiate(offer) {
  offer = Number(offer);
  if (isNaN(offer)) {
    return { accepted: false, message: "That doesn't look like a number. Try again!" };
  }
  if (offer >= MAX_PRICE) {
    return { accepted: true, finalPrice: MAX_PRICE, message: `Deal! We'll do it for $${MAX_PRICE}.` };
  }
  if (offer >= MIN_PRICE) {
    return { accepted: true, finalPrice: offer, message: `Deal! We accept $${offer}.` };
  }
  // Counter-offer: meet in the middle, but never below MIN_PRICE
  const counter = Math.max(MIN_PRICE, Math.round((offer + MIN_PRICE) / 2));
  return {
    accepted: false,
    counterOffer: counter,
    message: `That's a bit low for us. Could you do $${counter} instead?`
  };
}

// ---- LOGIN ----
// Password is checked against the hidden .env file, NEVER written in this code.
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
    res.json({ success: true });
  } else {
    res.status(401).json({ success: false, message: 'Wrong email or password' });
  }
});

// ---- CUSTOMER SUBMITS A REQUEST ----
app.post('/api/request', (req, res) => {
  const data = loadData();
  const newRequest = {
    id: Date.now().toString(),
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone,
    clothesSize: req.body.clothesSize,
    motionSickness: req.body.motionSickness,
    photoEpilepsy: req.body.photoEpilepsy,
    product: 'Headset + Vibration Suit',
    offer: req.body.offer,
    status: 'pending', // pending -> accepted -> active -> returned
    createdAt: new Date().toISOString(),
    trialEndsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    finalPrice: null,
    plan: null // "buy" (500) or "rent" (100/month)
  };

  const negotiationResult = negotiate(req.body.offer);
  newRequest.negotiation = negotiationResult;
  if (negotiationResult.accepted) {
    newRequest.finalPrice = negotiationResult.finalPrice;
  }

  data.requests.push(newRequest);
  saveData(data);

  res.json({ request: newRequest, negotiation: negotiationResult });
});

// ---- ADMIN: GET ALL REQUESTS (for dashboard) ----
app.get('/api/requests', (req, res) => {
  const data = loadData();
  res.json(data.requests);
});

// ---- ADMIN: ACCEPT A REQUEST (sends email automatically) ----
app.post('/api/requests/:id/accept', async (req, res) => {
  const data = loadData();
  const reqItem = data.requests.find(r => r.id === req.params.id);
  if (!reqItem) return res.status(404).json({ message: 'Not found' });

  reqItem.status = 'active';
  reqItem.plan = req.body.plan || 'rent'; // admin can choose, defaults to rent
  saveData(data);

  try {
    await sendAcceptanceEmail(reqItem);
    res.json({ success: true, request: reqItem });
  } catch (err) {
    console.error(err);
    res.json({ success: true, request: reqItem, emailError: 'Saved, but email failed to send.' });
  }
});

// ---- ADMIN: MARK AS RETURNED ----
app.post('/api/requests/:id/return', (req, res) => {
  const data = loadData();
  const reqItem = data.requests.find(r => r.id === req.params.id);
  if (!reqItem) return res.status(404).json({ message: 'Not found' });
  reqItem.status = 'returned';
  saveData(data);
  res.json({ success: true, request: reqItem });
});

// ---- EMAIL SENDING (uses Gmail) ----
async function sendAcceptanceEmail(reqItem) {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD // NOT your normal password! See README.
    }
  });

  const priceText = reqItem.plan === 'buy'
    ? `Buy for $500`
    : `Rent for $100/month`;

  await transporter.sendMail({
    from: process.env.GMAIL_USER,
    to: reqItem.email,
    subject: 'Your VR Rental Request Was Accepted! 🎉',
    text: `Hi ${reqItem.name},

Great news! Your request for the ${reqItem.product} has been accepted.

Final price agreed: $${reqItem.finalPrice}
Plan: ${priceText}

Your 30-day free trial ends on: ${new Date(reqItem.trialEndsAt).toDateString()}

After your trial, please return the product or choose to buy/rent as agreed.

Thanks!`
  });
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running! Open http://localhost:${PORT} in your browser`);
});
