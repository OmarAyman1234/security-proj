const mongoose = require('mongoose');

const menuSchema = new mongoose.Schema({
  menu_name: {
    type: String,
    required: true
  },
  menu_url: {
    type: String,
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Menu', menuSchema);