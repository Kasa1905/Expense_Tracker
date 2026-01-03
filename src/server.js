const express = require('express');
const cors = require('cors');
const path = require('path');
const { ensureStorage, readData, writeData } = require('./storage');

const app = express();
const PORT = process.env.PORT || 3000;

// Path Config
const PUBLIC_DIR = path.join(__dirname, '../public');

// Ensure data directory exists (no-op on Vercel where /tmp is present)
ensureStorage();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(PUBLIC_DIR)); // Serve static files from ../public

// Routes

// Get all transactions
app.get('/api/transactions', (req, res) => {
    const transactions = readData();
    res.json(transactions);
});

// Add a transaction
app.post('/api/transactions', (req, res) => {
    const { description, amount, type, category, date } = req.body;

    // Simple validation
    if (!description || !amount || !type || !category || !date) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const transactions = readData();
    const newTransaction = {
        id: Date.now(),
        description,
        amount: Number(amount),
        type,
        category,
        date
    };

    transactions.unshift(newTransaction);
    writeData(transactions);

    res.status(201).json(newTransaction);
});

// Delete a transaction
app.delete('/api/transactions/:id', (req, res) => {
    const { id } = req.params;
    let transactions = readData();

    const initialLength = transactions.length;
    transactions = transactions.filter(t => t.id != id);

    if (transactions.length === initialLength) {
        return res.status(404).json({ error: 'Transaction not found' });
    }

    writeData(transactions);
    res.json({ message: 'Transaction deleted' });
});

// Start Server
app.listen(PORT, () => {
    console.log(`\n🚀 Server running at http://localhost:${PORT}`);
    console.log(`📂 Serving static files from: ${PUBLIC_DIR}`);
});
