const transactionForm = document.getElementById('transactionForm');
const transactionList = document.getElementById('transactionList');
const totalIncome = document.getElementById('totalIncome');
const totalExpenses = document.getElementById('totalExpenses');
const balance = document.getElementById('balance');
const dateInput = document.getElementById('date');
const categoryChartCanvas = document.getElementById('categoryChart');

let categoryChart;
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

// Format money as ₦1,234.00
const money = n => '₦' + n.toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});

function save() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

function setToday() {
    dateInput.valueAsDate = new Date();
}

transactionForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const amount = parseFloat(document.getElementById('amount').value);
    const type = document.getElementById('type').value;
    const date = dateInput.value;

    // "food", "FOOD" and "Food" all become "Food" so the chart groups them together
    const rawCategory = document.getElementById('category').value.trim();
    const category = rawCategory.charAt(0).toUpperCase() + rawCategory.slice(1).toLowerCase();

    if (isNaN(amount) || amount <= 0 || !category || !type || !date) {
        alert('Please fill in all fields correctly.');
        return;
    }

    transactions.push({ id: Date.now(), amount, category, type, date });
    save();
    renderAll();
    transactionForm.reset();
    setToday();
});

// Delete a transaction
transactionList.addEventListener('click', function (e) {
    const btn = e.target.closest('.delete-btn');
    if (!btn) return;
    transactions = transactions.filter(t => t.id !== Number(btn.dataset.id));
    save();
    renderAll();
});

function renderList() {
    transactionList.innerHTML = '';

    if (transactions.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'empty';
        empty.textContent = 'No transactions yet.';
        transactionList.appendChild(empty);
        return;
    }

    [...transactions]
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
        .forEach(t => {
            const li = document.createElement('li');
            li.classList.add(t.type.toLowerCase());

            const info = document.createElement('span');
            info.className = 'info';
            info.textContent = `${t.category} - ${t.date}`;

            const amt = document.createElement('span');
            amt.className = 'amt';
            amt.textContent = (t.type === 'Income' ? '+' : '-') + money(t.amount);

            const del = document.createElement('button');
            del.className = 'delete-btn';
            del.dataset.id = t.id;
            del.setAttribute('aria-label', 'Delete transaction');
            del.textContent = '✕';

            li.append(info, amt, del);
            transactionList.appendChild(li);
        });
}

function updateSummary() {
    const income = transactions
        .filter(t => t.type === 'Income')
        .reduce((acc, t) => acc + t.amount, 0);

    const expenses = transactions
        .filter(t => t.type === 'Expense')
        .reduce((acc, t) => acc + t.amount, 0);

    totalIncome.textContent = money(income);
    totalExpenses.textContent = money(expenses);
    balance.textContent = money(income - expenses);
}

function updateChart() {
    const categories = [...new Set(transactions.map(t => t.category))];

    const totalFor = (category, type) => transactions
        .filter(t => t.category === category && t.type === type)
        .reduce((acc, t) => acc + t.amount, 0);

    const data = {
        labels: categories,
        datasets: [
            {
                label: 'Income',
                backgroundColor: 'rgba(22, 163, 74, 0.7)',
                data: categories.map(c => totalFor(c, 'Income'))
            },
            {
                label: 'Expenses',
                backgroundColor: 'rgba(220, 38, 38, 0.7)',
                data: categories.map(c => totalFor(c, 'Expense'))
            }
        ]
    };

    const config = {
        type: 'bar',
        data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'top' } },
            scales: { y: { beginAtZero: true } }
        }
    };

    if (categoryChart) categoryChart.destroy();
    categoryChart = new Chart(categoryChartCanvas, config);
}

function renderAll() {
    renderList();
    updateSummary();
    updateChart();
}

setToday();
renderAll();