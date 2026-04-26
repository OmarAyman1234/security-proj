const Quote = require('../models/Quote');

// 1. Get All quotes: Returns all quotes in the system (Available to any authenticated user)
exports.getAllQuotes = async (req, res) => {
  try {
    const quotes = await Quote.find().populate('addedBy', 'username').sort({ createdAt: -1 });
    return res.status(200).json(quotes);
  } catch (error) {
    console.error('Error fetching quotes:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// 2. NewQuote (FOR ADMINS ONLY): Admins can add a quote
exports.createQuote = async (req, res) => {
  try {
    const { text, author } = req.body;

    if (!text || !author) {
      return res.status(400).json({ message: 'Please provide both text and author' });
    }

    const newQuote = new Quote({
      text,
      author,
      addedBy: req.user._id 
    });

    await newQuote.save();
    return res.status(201).json(newQuote);
  } catch (error) {
    console.error('Error creating quote:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// 3. UpdateQuote (FOR ADMINS ONLY): Updates ONLY text and author, ONLY by the admin who created it
exports.updateQuote = async (req, res) => {
  try {
    const { id } = req.params;
    const { text, author } = req.body;

    const quote = await Quote.findById(id);

    if (!quote) {
      return res.status(404).json({ message: 'Quote not found' });
    }

    // Check if the current admin is the one who added the quote
    if (quote.addedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized: You can only update your own quotes' });
    }

    if (text) quote.text = text;
    if (author) quote.author = author;

    await quote.save();
    return res.status(200).json(quote);
  } catch (error) {
    console.error('Error updating quote:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// 4. DeleteQuotes (FOR ADMINS ONLY): Deletes the quote, ONLY by the admin who created it
exports.deleteQuote = async (req, res) => {
  try {
    const { id } = req.params;

    const quote = await Quote.findById(id);

    if (!quote) {
      return res.status(404).json({ message: 'Quote not found' });
    }

    // Check if the current admin is the one who added the quote
    if (quote.addedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized: You can only delete your own quotes' });
    }

    await Quote.findByIdAndDelete(id);
    return res.status(200).json({ message: 'Quote deleted successfully' });
  } catch (error) {
    console.error('Error deleting quote:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// 5. Get My Quotes (FOR ADMINS ONLY): Returns quotes added by the currently logged in admin
exports.getMyQuotes = async (req, res) => {
  try {
    const quotes = await Quote.find({ addedBy: req.user._id }).populate('addedBy', 'username').sort({ createdAt: -1 });
    return res.status(200).json(quotes);
  } catch (error) {
    console.error('Error fetching my quotes:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};
