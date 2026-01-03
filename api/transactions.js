const { ensureStorage, readData, writeData } = require('../src/storage');

module.exports = (req, res) => {
  ensureStorage();

  if (req.method === 'GET') {
    const transactions = readData();
    return res.status(200).json(transactions);
  }

  if (req.method === 'POST') {
    const { description, amount, type, category, date } = req.body || {};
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
      date,
    };

    transactions.unshift(newTransaction);
    writeData(transactions);

    return res.status(201).json(newTransaction);
  }

  if (req.method === 'DELETE') {
    const query = req.query || {};
    const id = query.id || query[0];
    if (!id) {
      return res.status(400).json({ error: 'Missing transaction id' });
    }

    let transactions = readData();
    const initialLength = transactions.length;
    transactions = transactions.filter((t) => String(t.id) !== String(id));

    if (transactions.length === initialLength) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    writeData(transactions);
    return res.status(200).json({ message: 'Transaction deleted' });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'Method Not Allowed' });
};
