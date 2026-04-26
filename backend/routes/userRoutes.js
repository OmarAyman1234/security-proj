const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, isAdmin } = require('../middlewares/authMiddleware');

// Profile routes (requires authentication, allowed for all roles)
router.get('/me', authenticate, userController.getMe);
router.put('/me', authenticate, userController.updateMe);

// Admin-only routes
router.get('/', authenticate, isAdmin, userController.getAllUsers);
router.put('/:id', authenticate, isAdmin, userController.updateUserRole);
router.delete('/:id', authenticate, isAdmin, userController.deleteUser);

module.exports = router;
