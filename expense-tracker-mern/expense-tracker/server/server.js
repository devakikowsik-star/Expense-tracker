import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
app.use(cors(), express.json());

const User = mongoose.model('User', new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
}));

const Expense = mongoose.model('Expense', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true, min: 1 },
  category: { type: String, enum: ['Food', 'Travel', 'Books', 'Other'], default: 'Food' },
  date: { type: String, required: true },
}));

// Sends async errors back as a response instead of crashing
const wrap = (fn) => (req, res) =>
  fn(req, res).catch((e) => res.status(400).json({ error: e.message }));

const token = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

app.post('/api/register', wrap(async (req, res) => {
  const { email, password } = req.body;
  if (!password || password.length < 6) throw new Error('Password needs 6 or more characters');
  if (await User.findOne({ email: String(email).toLowerCase() })) throw new Error('Email already registered');
  const user = await User.create({ email, password: await bcrypt.hash(password, 10) });
  res.json({ token: token(user) });
}));

app.post('/api/login', wrap(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() });
  if (!user || !(await bcrypt.compare(String(req.body.password), user.password)))
    throw new Error('Wrong email or password');
  res.json({ token: token(user) });
}));

function auth(req, res, next) {
  try {
    req.userId = jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_SECRET).id;
    next();
  } catch {
    res.status(401).json({ error: 'Please log in again' });
  }
}

app.get('/api/expenses', auth, wrap(async (req, res) => {
  res.json(await Expense.find({ user: req.userId }).sort('-date'));
}));

app.post('/api/expenses', auth, wrap(async (req, res) => {
  const { amount, category, date } = req.body;
  res.json(await Expense.create({ amount, category, date, user: req.userId }));
}));

app.delete('/api/expenses/:id', auth, wrap(async (req, res) => {
  await Expense.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ ok: true });
}));

await mongoose.connect(process.env.MONGO_URI);
app.listen(process.env.PORT || 5000, () => console.log('API running'));
