const User = require('../models/User');
const Role = require('../models/Role');

// 1. GetAllUsers (For admins only): Fetches all users except the currently logged in admin.
exports.getAllUsers = async (req, res) => {
  try {
    // req.user is guaranteed to be set and populated if using authMiddleware
    const currentAdminId = req.user._id;

    // Find all users except the current admin, exclude passwords
    const users = await User.find({ _id: { $ne: currentAdminId } })
      .select('-password')
      .populate('role', 'role_name');

    return res.status(200).json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// 2. Update user (For admins only): Modifies the role of the user ONLY if it was not an admin
exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { roleId } = req.body; // Expecting the new Role ObjectId

    // 1. Find the target user and populate their current role
    const targetUser = await User.findById(id).populate('role');

    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // 2. Check if the target user is currently an Admin
    // Using case-insensitive check or direct match 'Admin' depending on your DB data
    if (targetUser.role && targetUser.role.role_name.toLowerCase() === 'admin') {
      return res.status(403).json({ message: 'Cannot modify the role of an admin user.' });
    }

    // 3. Verify the new role exists
    const newRole = await Role.findById(roleId);
    if (!newRole) {
      return res.status(404).json({ message: 'The provided role does not exist.' });
    }

    // 4. Update the role
    targetUser.role = roleId;
    await targetUser.save();

    return res.status(200).json({ 
      message: 'User role updated successfully', 
      user: {
        _id: targetUser._id,
        username: targetUser.username,
        role: targetUser.role
      } 
    });
  } catch (error) {
    console.error('Error updating user:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// 3. Delete user (For admins only): Deletes users whose role is NOT ADMIN
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Find the target user and populate their role
    const targetUser = await User.findById(id).populate('role');

    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // 2. Check if the target user is currently an Admin
    if (targetUser.role && targetUser.role.role_name.toLowerCase() === 'admin') {
      return res.status(403).json({ message: 'Cannot delete an admin user.' });
    }

    // 3. Delete the user
    await User.findByIdAndDelete(id);

    return res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// 4. Get currently logged in user profile (For any authenticated user)
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('role', 'role_name');
      
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.status(200).json(user);
  } catch (error) {
    console.error('Error fetching profile:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// 5. Update currently logged in user profile (For any authenticated user)
exports.updateMe = async (req, res) => {
  try {
    const { username } = req.body;
    
    // We retrieve the document so we can use save() and trigger the pre-save hook for password hashing
    const targetUser = await User.findById(req.user._id).populate('role', 'role_name');

    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (username) {
      // Check if username is already taken by another user
      const existingUser = await User.findOne({ username });
      if (existingUser) {
        return res.status(400).json({ message: 'Username is already taken' });
      }
      targetUser.username = username;
    }
    
    await targetUser.save();

    return res.status(200).json({
      message: 'Profile updated successfully',
      user: {
        _id: targetUser._id,
        username: targetUser.username,
        role: targetUser.role
      }
    });

  } catch (error) {
    // Handle Mongoose validation errors (like minimum length or custom regex)
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    // Handle MongoDB duplicate key error (just in case the manual check missed it due to race condition)
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Username is already taken' });
    }
    
    console.error('Error updating profile:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};
