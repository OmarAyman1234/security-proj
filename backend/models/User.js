const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    minlength: [4, 'Username must be at least 4 characters long'],
    validate: {
      validator: function(v) {
        return /^[^0-9]/.test(v); // Ensures it doesn't start with a number
      },
      message: props => `Username "${props.value}" cannot start with a number.`
    }
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Role',
    required: true
  }
}, { timestamps: true });

// Hash the password before saving
userSchema.pre('save', async function() {
  if (!this.isModified('password')) {
    return;
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (err) {
    throw new Error(err);
  }
});

module.exports = mongoose.model('User', userSchema);