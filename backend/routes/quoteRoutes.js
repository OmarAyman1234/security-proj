const express = require('express');
const router = express.Router();
const quoteController = require('../controllers/quoteController');
const { authenticate, isAdmin } = require('../middlewares/authMiddleware');

// 1. Get All Quotes (Any authenticated user)
router.get('/', authenticate, quoteController.getAllQuotes);

// 5. Get My Quotes (Admins only)
router.get('/my-quotes', authenticate, isAdmin, quoteController.getMyQuotes);

// 2. Add New Quote (Admins only)
router.post('/', authenticate, isAdmin, quoteController.createQuote);

// 3. Update Existing Quote (Admins only, specific ownership check is done in controller)
router.put('/:id', authenticate, isAdmin, quoteController.updateQuote);

// 4. Delete Quote (Admins only, specific ownership check is done in controller)
router.delete('/:id', authenticate, isAdmin, quoteController.deleteQuote);

module.exports = router;
