/**
 * Expense Tracker Pro - Core Logic (v2.1)
 * Handles state, API, Chart.js, and Theme Toggling.
 */

const API_URL = 'http://localhost:3000/api/transactions';

let transactions = [];
let expenseChart = null;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    fetchTransactions();
    setupEventListeners();
    setupTheme(); // Initialize theme
});

/* --- Theme Handling --- */
function setupTheme() {
    const toggleBtn = document.getElementById('theme-toggle');
    const storedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    // Apply stored preference or system default
    if (storedTheme === 'dark' || (!storedTheme && prefersDark)) {
        document.body.classList.add('dark-mode');
    }

    toggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');

        // Save preference
        if (document.body.classList.contains('dark-mode')) {
            localStorage.setItem('theme', 'dark');
        } else {
            localStorage.setItem('theme', 'light');
        }

        // Update Chart colors if it exists (for better visibility)
        if (expenseChart) {
            updateChart();
        }
    });
}

/* --- API Handling --- */
async function fetchTransactions() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch data');
        transactions = await response.json();
        updateUI();
    } catch (error) {
        console.error('Error:', error);
        showToast('Error loading data from server');
    }
}

async function addTransaction(transaction) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(transaction)
        });

        if (!response.ok) throw new Error('Failed to add transaction');

        const newTransaction = await response.json();
        transactions.unshift(newTransaction);

        updateUI();
        showToast('Transaction Added Successfully');
        return true;
    } catch (error) {
        console.error('Error:', error);
        showToast('Failed to save transaction');
        return false;
    }
}

async function removeTransaction(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to delete transaction');

        transactions = transactions.filter(t => t.id !== id);
        updateUI();
        showToast('Transaction Deleted');
    } catch (error) {
        console.error('Error:', error);
        showToast('Failed to delete transaction');
    }
}

/* --- UI Updates --- */
function updateUI() {
    renderList();
    updateValues();
    updateChart();
}

function updateValues() {
    const total = transactions.reduce((acc, t) => acc + (t.type === 'income' ? t.amount : -t.amount), 0);
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((acc, t) => acc + t.amount, 0);
    const expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => acc + t.amount, 0);

    document.getElementById('net-balance').innerText = formatCurrency(total);
    document.getElementById('total-income').innerText = formatCurrency(income);
    document.getElementById('total-expenses').innerText = formatCurrency(expense);

    // Toggle Empty State
    const emptyState = document.getElementById('empty-state');
    emptyState.style.display = transactions.length === 0 ? 'flex' : 'none';
}

function renderList() {
    const list = document.getElementById('transaction-list');
    list.innerHTML = '';

    transactions.forEach(transaction => {
        const item = document.createElement('div');
        item.classList.add('transaction-item', transaction.type);

        const sign = transaction.type === 'expense' ? '-' : '+';

        item.innerHTML = `
            <div class="t-info">
                <span class="t-desc">${escapeHtml(transaction.description)}</span>
                <span class="t-meta">
                    <span class="category-tag">${transaction.category}</span>
                    ${formatDate(transaction.date)}
                </span>
            </div>
            <div class="t-right">
                <span class="t-amount ${transaction.type === 'income' ? 'positive' : 'negative'}">
                    ${sign} ${formatCurrency(transaction.amount, false)}
                </span>
                <button class="delete-btn" onclick="removeTransaction(${transaction.id})" aria-label="Delete">
                    &times;
                </button>
            </div>
        `;
        list.appendChild(item);
    });
}

/* --- Chart.js Integration --- */
function updateChart() {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    const isDark = document.body.classList.contains('dark-mode');
    const textColor = isDark ? '#e2e8f0' : '#1e293b';

    // Aggregate Expenses by Category
    const expensesByCategory = {};
    transactions
        .filter(t => t.type === 'expense')
        .forEach(t => {
            expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
        });

    const labels = Object.keys(expensesByCategory);
    const data = Object.values(expensesByCategory);

    if (data.length === 0) {
        if (expenseChart) {
            expenseChart.destroy();
            expenseChart = null;
        }
        return;
    }

    const config = {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: [
                    '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b',
                    '#10b981', '#3b82f6', '#6366f1', '#14b8a6'
                ],
                borderWidth: isDark ? 0 : 2,
                borderColor: isDark ? 'transparent' : '#ffffff',
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: textColor,
                        font: { family: 'Outfit', size: 11 },
                        usePointStyle: true,
                        boxWidth: 8
                    }
                }
            },
            cutout: '70%',
            elements: { arc: { borderWidth: 0 } }
        }
    };

    if (expenseChart) {
        expenseChart.data = config.data;
        expenseChart.options.plugins.legend.labels.color = textColor; // Update color on theme switch
        expenseChart.update();
    } else {
        expenseChart = new Chart(ctx, config);
    }
}

/* --- Event Listeners --- */
function setupEventListeners() {
    const form = document.getElementById('transaction-form');
    const errorMsg = document.getElementById('form-error');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const date = document.getElementById('trans-date').value;
        const desc = document.getElementById('trans-desc').value.trim();
        const category = document.getElementById('trans-category').value;
        const amount = +document.getElementById('trans-amount').value;
        const typeIncome = document.getElementById('type-income').checked;
        const type = typeIncome ? 'income' : 'expense';

        if (!date || !desc || !category || isNaN(amount) || amount <= 0) {
            showError(errorMsg);
            return;
        }

        const success = await addTransaction({
            date, description: desc, category, amount, type
        });

        if (success) {
            form.reset();
            document.getElementById('type-expense').checked = true;
            document.getElementById('trans-date').valueAsDate = new Date();
        }
    });

    document.getElementById('trans-date').valueAsDate = new Date();
}

/* --- Helpers --- */
function showError(el) {
    el.classList.remove('hidden');
    setTimeout(() => el.classList.add('hidden'), 3000);
}

function formatCurrency(num, withSign = true) {
    let formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(Math.abs(num));
    if (withSign) return num < 0 ? `-${formatted}` : formatted;
    return formatted;
}

function formatDate(dateString) {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-');
    return `${month}/${day}/${year}`;
}

function escapeHtml(text) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return text.replace(/[&<>"']/g, m => map[m]);
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.innerText = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

window.removeTransaction = removeTransaction;
