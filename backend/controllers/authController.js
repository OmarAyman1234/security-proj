const User = require('../models/User');
const Role = require('../models/Role');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

exports.register = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    // Default Role
    let defaultRole = await Role.findOne({ role_name: 'User' });
    if (!defaultRole) {
      // Create the default role if it doesn't exist yet
      defaultRole = new Role({ role_name: 'User' });
      await defaultRole.save();
    }

    // Create a new user
    const user = new User({
      username,
      password,
      role: defaultRole._id
    });

    await user.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find the user and populate the role to include it in the token
    const user = await User.findOne({ username }).populate('role');
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password using bcrypt
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Create JWT
    const payload = {
      id: user._id,
      username: user.username,
      role: user.role
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'your_default_secret_key_here',
      { expiresIn: '12h' }
    );

    res.status(200).json({ token, message: 'Logged in successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.logout = async (req, res) => {
  // Since JWT is stateless, logout is primarily handled client-side by deleting the token.
  // We send a success message to indicate the API consumed the request.
  res.status(200).json({ message: 'Logged out successfully' });
};