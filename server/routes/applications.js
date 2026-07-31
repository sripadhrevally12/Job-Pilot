const express = require('express');
const Application = require('../models/Application');
const auth = require('../middleware/auth');
const router = express.Router();

// All routes below require login
router.use(auth);

// GET all applications for logged-in user
router.get('/', async (req, res) => {
  try {
    const apps = await Application.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET a single application
router.get('/:id', async (req, res) => {
  try {
    const app = await Application.findOne({ _id: req.params.id, user: req.userId });
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json(app);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// CREATE a new application
router.post('/', async (req, res) => {
  try {
    const { company, role, jobDescription, status, notes } = req.body;
    const app = await Application.create({
      user: req.userId,
      company,
      role,
      jobDescription,
      status,
      notes,
    });
    res.status(201).json(app);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// UPDATE an application (e.g., change status, add notes)
router.put('/:id', async (req, res) => {
  try {
    const app = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
     { returnDocument: 'after' }
    );
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json(app);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE an application
router.delete('/:id', async (req, res) => {
  try {
    const app = await Application.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json({ message: 'Application deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;