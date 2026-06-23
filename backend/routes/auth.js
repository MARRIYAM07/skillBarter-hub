const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Skill = require('../models/Skill');
const auth = require('../middleware/auth');

// JWT Secret Key Configuration Fallback
const JWT_SECRET = process.env.JWT_SECRET || 'skillbarter_secure_jwt_token_key_generation_string';

/* =========================================================================
   1. USER REGISTRATION ENDPOINT
   ========================================================================= */
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate incoming input structural contents
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please complete all required profile entry fields.' });
    }

    // Verify unique constraints are satisfied
    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ message: 'An account with that email address already exists.' });
    }

    // Cryptographically hash user password credentials
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Save user instance to collection space
    const newUser = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      credits: 5, // Welcoming grant allowance
      totalEarned: 0,
      totalSpent: 0,
      sessionsDone: 0
    });

    const savedUser = await newUser.save();

    // Sign payload authentication token access key assignment
    const token = jwt.sign({ id: savedUser._id }, JWT_SECRET, { expiresIn: '24h' });

    res.status(201).json({
      token,
      user: {
        id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
        credits: savedUser.credits,
        totalEarned: savedUser.totalEarned,
        totalSpent: savedUser.totalSpent,
        sessionsDone: savedUser.sessionsDone
      }
    });

  } catch (err) {
    res.status(500).json({ message: 'Internal server error during registration.', error: err.message });
  }
});

/* =========================================================================
   2. USER LOGIN / IDENTITY VERIFICATION ENDPOINT
   ========================================================================= */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide both email and password credentials.' });
    }

    // Look up target account record index matching normalized email string
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials provided.' });
    }

    // Check password signature matching
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials provided.' });
    }

    // Sign active session authorization token signature key
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        credits: user.credits,
        totalEarned: user.totalEarned,
        totalSpent: user.totalSpent,
        sessionsDone: user.sessionsDone
      }
    });

  } catch (err) {
    res.status(500).json({ message: 'Internal server error during login operations.', error: err.message });
  }
});

/* =========================================================================
   3. SECURE ACCOUNT DELETION ENDPOINT (DANGER ZONE SECURED CONTROLS)
   ========================================================================= */
router.post('/delete-account', auth, async (req, res) => {
  try {
    const { password } = req.body;

    // Strict validation verification gate
    if (!password) {
      return res.status(400).json({ message: 'Password verification is required to perform account deletion.' });
    }

    // Fetch account user instance object context safely matching middleware validation data payload
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'Account context entity lookup record reference not found.' });
    }

    // Re-verify credential matching identity checks using cryptographically secure hashing verification
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Incorrect identity authentication password. Access Denied.' });
    }

    // Cascade database structural updates: Clear any published skill barter offers created by this user
    await Skill.deleteMany({ owner: req.user.id });

    // Erase the master authentication user document mapping record safely from collection workspace
    await User.findByIdAndDelete(req.user.id);

    res.json({ 
      success: true, 
      message: 'Account profile metadata along with all published skillset items dropped and erased successfully.' 
    });

  } catch (err) {
    res.status(500).json({ message: 'Critical failure running transactional cascade data dropping records.', error: err.message });
  }
});

module.exports = router;