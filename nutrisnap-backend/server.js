require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs'); 
const User = require('./models/User'); 

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Increased limit to allow profile picture strings

// Database Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log(' Connected to MongoDB: dietDB'))
  .catch(err => console.error(' MongoDB Connection error:', err));

// --- ROUTES ---

// 1. TEST ROUTE
app.get('/', (req, res) => {
  res.send('NutriSnap Backend is running...');
});

// 2. SIGN UP ROUTE
app.post('/api/signup', async (req, res) => {
  try {
    const { name, email, password, age, height, weight, goal, allergies, conditions } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) return res.status(400).json({ message: "User already exists" });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      age,
      height,
      weight,
      goal,
      allergies: allergies ? allergies.split(',').map(s => s.trim()) : [],
      conditions: conditions ? conditions.split(',').map(s => s.trim()) : []
    });

    await newUser.save();
    res.status(201).json({ message: "User registered successfully!", userId: newUser._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. LOGIN ROUTE
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(400).json({ message: "Invalid Email or Password" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid Email or Password" });

    const { password: _, ...userData } = user._doc;
    res.json(userData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. GET USER PROFILE
app.get('/api/user/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. UPDATE USER PROFILE (This was the missing part!)
app.put('/api/user/:id', async (req, res) => {
  try {
    const { name, age, height, weight, goal, allergies, conditions, avatar } = req.body;

    // Convert comma-separated strings to arrays if they are provided as strings
    const updatedAllergies = typeof allergies === 'string' ? allergies.split(',').map(s => s.trim()) : allergies;
    const updatedConditions = typeof conditions === 'string' ? conditions.split(',').map(s => s.trim()) : conditions;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        name,
        age,
        height,
        weight,
        goal,
        avatar,
        allergies: updatedAllergies,
        conditions: updatedConditions
      },
      { new: true } // Returns the updated document
    );

    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// START SERVER
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(` Server is running on port ${PORT}`);
});