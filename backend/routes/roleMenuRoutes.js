const express = require('express');
const router = express.Router();
const roleMenuController = require('../controllers/roleMenuController');
const { authenticate, isAdmin } = require('../middlewares/authMiddleware');

router.post('/', authenticate, isAdmin, roleMenuController.createRoleMenu);
router.get('/authorized-menus', authenticate, roleMenuController.getAuthorizedMenus);
router.put('/:id', authenticate, isAdmin, roleMenuController.updateRoleMenu);
router.delete('/:id', authenticate, isAdmin, roleMenuController.deleteRoleMenu);

module.exports = router;