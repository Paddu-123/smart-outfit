const express = require('express');
const router = express.Router();
const multer = require('multer');
const jwt = require('jsonwebtoken');
const Outfit = require('../models/outfitModel');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// Middleware to verify token
const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Not authorized' });
  }
};

// Add outfit
router.post('/', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    const { name, type, weatherTag, color } = req.body;
    
    const outfit = new Outfit({
      userId: req.userId,
      name,
      type,
      imageUrl: req.file ? `/uploads/${req.file.filename}` : '',
      weatherTag,
      color
    });

    await outfit.save();
    res.status(201).json(outfit);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all outfits for user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const outfits = await Outfit.find({ userId: req.userId });
    res.json(outfits);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get outfits by weather tag
router.get('/weather/:weatherTag', authMiddleware, async (req, res) => {
  try {
    const { weatherTag } = req.params;
    const outfits = await Outfit.find({ 
      userId: req.userId,
      $or: [
        { weatherTag: weatherTag },
        { weatherTag: 'all-season' }
      ]
    });
    res.json(outfits);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete outfit
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const outfit = await Outfit.findOne({ 
      _id: req.params.id, 
      userId: req.userId 
    });
    
    if (!outfit) {
      return res.status(404).json({ message: 'Outfit not found' });
    }

    // Delete image file
    if (outfit.imageUrl) {
      const imagePath = path.join(__dirname, '..', outfit.imageUrl);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await Outfit.deleteOne({ _id: req.params.id });
    res.json({ message: 'Outfit deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;