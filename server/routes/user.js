// server/routes/user.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/auth');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const safeName = Date.now() + '-' + file.originalname.replace(/\s+/g, '-');
    cb(null, safeName);
  }
});
const upload = multer({ storage });

// GET current user profile
router.get('/me', auth, async (req, res) => {
  try {
    // Debug
    // console.log('GET /me - req.user:', req.user);
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error('GET /me error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// UPDATE profile with optional image upload
router.put('/me', auth, upload.single('profileImage'), async (req, res) => {
  try {
    console.log('PUT /me - req.user:', req.user);          // debug
    console.log('PUT /me - req.body:', req.body);          // debug
    console.log('PUT /me - req.file:', req.file);          // debug

    const userId = req.user && req.user.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const updates = {};
    if (req.body.name) updates.name = req.body.name;
    if (req.body.phone) updates.phone = req.body.phone;
    if (req.body.address) updates.address = req.body.address;
    if (req.body.bio) updates.bio = req.body.bio;
    if (req.file) {
      // Save path relative to server that frontend can use: /uploads/<filename>
      updates.profileImage = `/uploads/${req.file.filename}`;
    }
    const updatedUser = await User.findByIdAndUpdate(userId, updates, { new: true }).select('-password');
    res.json(updatedUser);
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ message: err.message || 'Server error' });
  }
});

module.exports = router;
