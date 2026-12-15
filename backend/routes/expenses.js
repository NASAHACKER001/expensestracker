const router = require('express').Router();
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const Expense = require('../models/Expense');

router.use(auth); // every route below needs a valid token

// READ: all my expenses, optional ?category=Food
router.get('/', async (req, res) => {
  try {
    const filter = { user: req.userId };
    if (req.query.category) filter.category = req.query.category;
    res.json(await Expense.find(filter).sort({ date: -1 }));
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// SUMMARY: total per category (MongoDB aggregation)
router.get('/summary', async (req, res) => {
  try {
    const data = await Expense.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.userId) } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// CREATE
router.post('/', async (req, res) => {
  try {
    const { title, amount, category, date } = req.body;
    const expense = await Expense.create({ title, amount, category, date, user: req.userId });
    res.json(expense);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

// UPDATE (only my own expense)
router.put('/:id', async (req, res) => {
  try {
    const { title, amount, category, date } = req.body;
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { title, amount, category, date },
      { new: true, runValidators: true }
    );
    if (!expense) return res.status(404).json({ msg: 'Expense not found' });
    res.json(expense);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

// DELETE (only my own expense)
router.delete('/:id', async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!expense) return res.status(404).json({ msg: 'Expense not found' });
    res.json({ msg: 'Deleted' });
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

module.exports = router;
