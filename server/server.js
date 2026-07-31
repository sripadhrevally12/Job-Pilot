require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/applications', require('./routes/applications'));   
app.use('/api/ai', require('./routes/ai'));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
  res.json({
    message: "🚀 JobPilot API is running successfully!",
    status: "OK"
  });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));