const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');
const { authenticate, isAdmin } = require('../middlewares/authMiddleware');

router.post('/', authenticate, isAdmin, menuController.createMenu);
router.get('/', authenticate, isAdmin, menuController.getAllMenus);
router.get('/:id', authenticate, menuController.getMenuById);
router.put('/:id', authenticate, isAdmin, menuController.updateMenu);
router.delete('/:id', authenticate, isAdmin, menuController.deleteMenu);

module.exports = router;