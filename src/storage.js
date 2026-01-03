const fs = require('fs');
const path = require('path');

const isVercel = !!process.env.VERCEL;
const dataDir = isVercel ? '/tmp' : path.join(__dirname, '../data');
const dataFile = path.join(dataDir, 'transactions.json');

const ensureStorage = () => {
  // On Vercel, /tmp always exists; locally ensure data dir.
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
};

const readData = () => {
  if (!fs.existsSync(dataFile)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(dataFile, 'utf8');
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error('Error reading data file:', err);
    return [];
  }
};

const writeData = (data) => {
  try {
    ensureStorage();
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error writing data file:', err);
  }
};

module.exports = {
  isVercel,
  dataFile,
  ensureStorage,
  readData,
  writeData,
};
