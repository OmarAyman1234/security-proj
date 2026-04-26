const RoleMenu = require('../models/RoleMenu');
const Role = require('../models/Role');
const jwt = require('jsonwebtoken');

exports.createRoleMenu = async (req, res) => {
  try {
    const { role_id, menu_id } = req.body;
    
    // Check if it already exists
    const existing = await RoleMenu.findOne({ role_id, menu_id });
    if (existing) {
      return res.status(400).json({ message: 'Role menu assignment already exists' });
    }

    const roleMenu = new RoleMenu({ role_id, menu_id });
    await roleMenu.save();
    res.status(201).json(roleMenu);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateRoleMenu = async (req, res) => {
  try {
    const { id } = req.params;
    const { role_id, menu_id } = req.body;

    const existing = await RoleMenu.findOne({ role_id, menu_id, _id: { $ne: id } });
    if (existing) {
      return res.status(400).json({ message: 'Role menu assignment already exists for this role and menu' });
    }

    const updatedRoleMenu = await RoleMenu.findByIdAndUpdate(
      id,
      { role_id, menu_id },
      { new: true }
    );
    if (!updatedRoleMenu) return res.status(404).json({ message: 'RoleMenu not found' });
    res.status(200).json(updatedRoleMenu);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteRoleMenu = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedRoleMenu = await RoleMenu.findByIdAndDelete(id);
    if (!deletedRoleMenu) return res.status(404).json({ message: 'RoleMenu not found' });
    res.status(200).json({ message: 'RoleMenu deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAuthorizedMenus = async (req, res) => {
  try {
    const roleId = req.user.role._id;
    
    const roleMenus = await RoleMenu.find({ role_id: roleId }).populate('menu_id');
    
    const authorizedMenus = roleMenus.map(rm => rm.menu_id);
    res.status(200).json(authorizedMenus);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};