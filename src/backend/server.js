const dotenv = require('dotenv');

// Load env vars
dotenv.config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { connectGridFS, initStorage } = require('./config/gridfs');

// Connect to Database
const dbPromise = connectDB();

// Init GridFS stream and storage when DB connects
dbPromise.then(conn => {
    if (!conn) {
        console.error("Failed to connect to MongoDB. GridFS storage will not be initialized.");
        return;
    }
    connectGridFS(conn.connection);
    initStorage(Promise.resolve(conn));
});

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true
}));
app.use(express.json());

// Request Logging Middleware
app.use((req, res, next) => {
    console.log(`[Request] ${req.method} ${req.url} `);
    next();
});

app.use('/api/notes', require('./routes/notes'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/admin', require('./routes/admin'));

// Public Route (No Auth Required)
app.get('/api/public', (req, res) => {
    res.json({ message: 'This is a public route, accessible to everyone.' });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('Global Error Handler:', err);
    res.status(500).json({ message: 'Server Error', error: err.message });
});

// Handle Uncaught Exceptions
process.on('uncaughtException', (err) => {
    console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
    console.error(err.name, err.message, err.stack);
});

process.on('unhandledRejection', (err) => {
    console.error('UNHANDLED REJECTION! 💥 Shutting down...');
    console.error(err.name, err.message, err.stack);
});

// Start Server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT} `);
});
