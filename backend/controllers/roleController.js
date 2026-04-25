const Role = require('../models/Role');

exports.createRole = async (req, res) => {
  try {
    const { role_name } = req.body;
    const existingRole = await Role.findOne({ role_name });
    if (existingRole) {
      return res.status(400).json({ message: 'Role name already exists' });
    }
    const role = new Role({ role_name });
    await role.save();
    res.status(201).json(role);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role_name } = req.body;
    
    const existingRole = await Role.findOne({ role_name, _id: { $ne: id } });
    if (existingRole) {
      return res.status(400).json({ message: 'Role name already exists' });
    }

    const updatedRole = await Role.findByIdAndUpdate(
      id,
      { role_name },
      { new: true }
    );
    if (!updatedRole) return res.status(404).json({ message: 'Role not found' });
    res.status(200).json(updatedRole);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteRole = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedRole = await Role.findByIdAndDelete(id);
    if (!deletedRole) return res.status(404).json({ message: 'Role not found' });
    res.status(200).json({ message: 'Role deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllRoles = async (req, res) => {
  try {
    const roles = await Role.find();
    res.status(200).json(roles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getRoleById = async (req, res) => {
  try {
    const { id } = req.params;
    const role = await Role.findById(id);
    if (!role) return res.status(404).json({ message: 'Role not found' });
    res.status(200).json(role);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};