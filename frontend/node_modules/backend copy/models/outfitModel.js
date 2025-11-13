const mongoose = require('mongoose');

const outfitSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['top', 'bottom', 'outerwear', 'footwear', 'accessories']
  },
  imageUrl: {
    type: String,
    required: true
  },
  weatherTag: {
    type: String,
    required: true,
    enum: ['hot', 'cold', 'rainy', 'all-season']
  },
  color: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Outfit', outfitSchema);