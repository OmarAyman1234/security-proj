const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const { connectDB } = require('./utils/connectDB');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Import Routes
const authRoutes = require('./routes/authRoutes');
const menuRoutes = require('./routes/menuRoutes');
const roleRoutes = require('./routes/roleRoutes');
const roleMenuRoutes = require('./routes/roleMenuRoutes');
const userRoutes = require('./routes/userRoutes');
const quoteRoutes = require('./routes/quoteRoutes');

// Basic Routes
app.use('/api/auth', authRoutes);
app.use('/api/menus', menuRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/roleMenus', roleMenuRoutes);
app.use('/api/users', userRoutes);
app.use('/api/quotes', quoteRoutes);

app.get('/', (req, res) => {
    res.send('API is running...');
});

// Start Server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    // Connect to DB
    connectDB();

    console.log(`Server is running on port ${PORT}`);
});
