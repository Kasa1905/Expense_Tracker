const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Path Config
const DATA_DIR = path.join(__dirname, '../data');
const DATA_FILE = path.join(DATA_DIR, 'transactions.json');
const PUBLIC_DIR = path.join(__dirname, '../public');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(PUBLIC_DIR)); // Serve static files from ../public

// Helpers
const readData = () => {
    if (!fs.existsSync(DATA_FILE)) {
        return [];
    }
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error("Error reading data:", err);
        return [];
    }
};

const writeData = (data) => {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    } catch (err) {
        console.error("Error writing data:", err);
    }
};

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
