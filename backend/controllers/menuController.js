const Menu = require('../models/Menu');

exports.createMenu = async (req, res) => {
  try {
    const { menu_name, menu_url } = req.body;
    const existingMenu = await Menu.findOne({ menu_name });
    if (existingMenu) {
      return res.status(400).json({ message: 'Menu name already exists' });
    }
    const menu = new Menu({ menu_name, menu_url });
    await menu.save();
    res.status(201).json(menu);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateMenu = async (req, res) => {
  try {
    const { id } = req.params;
    const { menu_name, menu_url } = req.body;
    
    // Check if another menu already has this name
    const existingMenu = await Menu.findOne({ menu_name, _id: { $ne: id } });
    if (existingMenu) {
      return res.status(400).json({ message: 'Menu name already exists' });
    }

    const updatedMenu = await Menu.findByIdAndUpdate(
      id,
      { menu_name, menu_url },
      { new: true }
    );
    if (!updatedMenu) return res.status(404).json({ message: 'Menu not found' });
    res.status(200).json(updatedMenu);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteMenu = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedMenu = await Menu.findByIdAndDelete(id);
    if (!deletedMenu) return res.status(404).json({ message: 'Menu not found' });
    res.status(200).json({ message: 'Menu deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllMenus = async (req, res) => {
  try {
    const menus = await Menu.find()
    res.status(200).json(menus);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMenuById = async (req, res) => {
  try {
    const { id } = req.params;
    const menu = await Menu.findById(id);
    if (!menu) return res.status(404).json({ message: 'Menu not found' });
    res.status(200).json(menu);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};