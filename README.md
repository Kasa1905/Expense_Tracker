# Expense Tracker Pro (v2.1)

A visually polished, full-stack Expense Tracker featuring a Glassmorphism UI, real-time charts, and Dark/Light mode support.

## ✨ Features

- Themes: one-click toggle between Light and Dark modes with saved preference.
- Glassmorphism: modern frosted-glass visuals with animated background shapes.
- Real-Time Charts: interactive doughnut chart for expense categories.
- Node.js Backend: Express REST API for persistence.
- Responsive: fluid layout for desktop and mobile.

## 🛠️ Tech Stack

- Frontend: HTML5, CSS3, JavaScript (ES6+), Chart.js.
- Backend: Node.js, Express.js.
- Persistence: JSON file storage.

## 📂 Project Structure

```
expense-tracker/
├── public/              # Static frontend assets
│   ├── css/style.css    # Styles & themes
│   ├── js/script.js     # UI logic & API calls
│   └── index.html       # Main layout
├── src/
│   └── server.js        # Express API server
├── data/
│   └── transactions.json # Data store (git ignored)
├── package.json         # Dependencies & scripts
└── README.md            # Documentation
```

## 🚀 How to Run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start server:
   ```bash
   npm start
   ```
3. Open app at http://localhost:3000

## ☁️ Deploying to Vercel

- The project ships with `vercel.json` and a serverless API at `/api/transactions`.
- Static assets live in `public/`; API is implemented in `api/transactions.js`.
- Data is stored on the filesystem. On Vercel this uses `/tmp`, which is **ephemeral**—data resets when the function is cold-started. For persistence, wire up a database (e.g., PlanetScale/MySQL, Supabase/Postgres) and update the storage layer.
- Deploy with:
  ```bash
  vercel
  ```
  or push to GitHub with Vercel Git integration enabled.

## 📝 Git Ready
Project includes `.gitignore` to exclude `node_modules`, env files, and logs.

---
Professional portfolio project.
