


// ==========================================
// STEP 1: CONNECT TO FASTAPI
// ==========================================

const API_URL = "";

// Save expenses in each person's own browser
async function fetch(url, options = {}) {
    const method = options.method || "GET";
    const data = options.body ? JSON.parse(options.body) : {};
    const id = Number(url.split("/").pop());
    let list = JSON.parse(localStorage.getItem("myExpenses") || "[]");
    let result = { message: "Done!" };
    const now = new Date();
    const today = new Date(now - now.getTimezoneOffset() * 60000)
        .toISOString().slice(0, 10);

    if (url.endsWith("/monthly-summary")) {
        const totals = {};
        list.forEach(function (e) {
            const month = e.date.slice(0, 7);
            totals[month] = (totals[month] || 0) + Number(e.amount);
        });
        result = Object.keys(totals).sort().reverse().map(function (month) {
            return { month: month, total_amount: totals[month] };
        });
    } else if (method === "GET") {
        result = list;
    } else {
        if (method === "POST") {
            list.unshift({ ...data, id: Date.now(), date: data.date || today });
            result.message = "Expense saved successfully!";
        } else if (method === "PUT") {
            list = list.map(e => e.id === id ? { ...e, ...data } : e);
            result.message = "Expense updated successfully!";
        } else if (method === "DELETE") {
            list = list.filter(e => e.id !== id);
            result.message = "Expense deleted successfully!";
        }
        localStorage.setItem("myExpenses", JSON.stringify(list));
    }

    return { ok: true, json: async () => result };
}

// ==========================================
// STEP 2: GET HTML ELEMENTS
// ==========================================

const expenseForm = document.getElementById("expense-form");
const expenseName = document.getElementById("expense-name");
const expenseAmount = document.getElementById("expense-amount");
const expenseCategory = document.getElementById("expense-category");

const expenseList = document.getElementById("expense-list");
const totalAmount = document.getElementById("total-amount");
const emptyMessage = document.getElementById("empty-message");

const searchExpense = document.getElementById("search-expense");
const filterCategory = document.getElementById("filter-category");

const summaryContainer = document.getElementById("monthly-summary");


// ==========================================
// STEP 3: STORE EXPENSES
// ==========================================

let expenses = [];

const allowedCategories = [
    "Food",
    "Transport",
    "Shopping",
    "Education",
    "Other",
    "Personal"
];


// ==========================================
// STEP 4: DISPLAY AND FILTER EXPENSES
// ==========================================

function displayExpenses() {

    expenseList.innerHTML = "";

    let total = 0;

    const searchText = searchExpense.value.toLowerCase().trim();
    const selectedCategory = filterCategory.value;

    const filteredExpenses = expenses.filter(function(expense) {

        const matchesName = String(expense.name)
            .toLowerCase()
            .includes(searchText);

        const matchesCategory =
            selectedCategory === "All" ||
            expense.category.toLowerCase() ===
            selectedCategory.toLowerCase();

        return matchesName && matchesCategory;

    });

    emptyMessage.style.display =
        filteredExpenses.length === 0 ? "block" : "none";

    filteredExpenses.forEach(function(expense) {

        total += Number(expense.amount);

        const expenseItem = document.createElement("div");
        expenseItem.className = "expense-item";

        const details = document.createElement("div");

        const name = document.createElement("strong");
        name.textContent = expense.name;

        const category = document.createElement("p");
       category.textContent = expense.category + " • " + expense.date;

        details.appendChild(name);
        details.appendChild(category);

        const amount = document.createElement("strong");
        amount.textContent =
            "₹" + Number(expense.amount).toFixed(2);

        expenseItem.appendChild(details);
        expenseItem.appendChild(amount);

        // EDIT BUTTON
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-button";

        editButton.addEventListener("click", function() {
            editExpense(expense);
        });

        expenseItem.appendChild(editButton);

        // DELETE BUTTON
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", function() {
            deleteExpense(expense.id);
        });

        expenseItem.appendChild(deleteButton);

        expenseList.appendChild(expenseItem);

    });

    totalAmount.textContent = "₹" + total.toFixed(2);

}


// ==========================================
// STEP 5: LOAD EXPENSES FROM DATABASE
// ==========================================

async function loadExpenses() {

    try {

        const response = await fetch(`${API_URL}/expenses`);

        if (!response.ok) {
            throw new Error("Could not load expenses");
        }

        expenses = await response.json();

        displayExpenses();

    } catch (error) {

        console.error("Expense Loading Error:", error);

        alert("Unable to connect to backend!");

    }

}


// ==========================================
// STEP 6: ADD A NEW EXPENSE
// ==========================================

expenseForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = expenseName.value.trim();
    const amount = Number(expenseAmount.value);
    const category = expenseCategory.value.trim();

    if (
        name === "" ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !category
    ) {

        alert("Please enter valid expense details!");
        return;

    }

    try {

        const response = await fetch(`${API_URL}/expenses`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name: name,
                amount: amount,
                category: category,
date: document.getElementById("expense-date").value
            })

        });

        if (!response.ok) {
            throw new Error("Failed to add expense");
        }

        const result = await response.json();

        alert(result.message);

        expenseForm.reset();

        await loadExpenses();
        await loadMonthlySummary();

    } catch (error) {

        console.error("Add Expense Error:", error);

        alert("Could not save expense!");

    }

});


// ==========================================
// STEP 7: DELETE AN EXPENSE
// ==========================================

async function deleteExpense(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this expense?"
    );

    if (!confirmDelete) return;

    try {

        const response = await fetch(
            `${API_URL}/expenses/${id}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Could not delete expense");
        }

        const result = await response.json();

        alert(result.message);

        await loadExpenses();
        await loadMonthlySummary();

    } catch (error) {

        console.error("Delete Error:", error);

        alert("Unable to delete expense!");

    }

}


// ==========================================
// STEP 8: EDIT AN EXISTING EXPENSE
// ==========================================

async function editExpense(expense) {

    const newName = prompt(
        "Enter new expense name:",
        expense.name
    );

    if (newName === null) return;

    const newAmount = prompt(
        "Enter new amount:",
        expense.amount
    );

    if (newAmount === null) return;

    const newCategory = prompt(
        "Enter category (Food, Transport, Shopping, Education, Other, Personal):",
        expense.category
    );

    if (newCategory === null) return;

    const cleanedName = newName.trim();
    const cleanedCategory = newCategory.trim();

    const amount = Number(newAmount);

    const validCategory = allowedCategories.find(function(category) {
        return category.toLowerCase() === cleanedCategory.toLowerCase();
    });

    if (cleanedName === "") {
        alert("Please enter an expense name!");
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid amount!");
        return;
    }

    if (!validCategory) {
        alert("Please enter a valid category!");
        return;
    }

    try {

        const response = await fetch(
            `${API_URL}/expenses/${expense.id}`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name: cleanedName,
                    amount: amount,
                    category: validCategory
                })
            }
        );

        if (!response.ok) {
            throw new Error("Unable to update expense");
        }

        const result = await response.json();

        alert(result.message);

        await loadExpenses();
        await loadMonthlySummary();

    } catch (error) {

        console.error("Edit Error:", error);

        alert("Could not update expense!");

    }

}


// ==========================================
// STEP 9: SEARCH EXPENSES
// ==========================================

searchExpense.addEventListener("input", function() {
    displayExpenses();
});


// ==========================================
// STEP 10: FILTER BY CATEGORY
// ==========================================

filterCategory.addEventListener("change", function() {
    displayExpenses();
});


// ==========================================
// STEP 11: LOAD MONTHLY EXPENSE SUMMARY
// ==========================================

async function loadMonthlySummary() {

    if (!summaryContainer) {
        console.error("HTML element monthly-summary was not found!");
        return;
    }

    try {

        const response = await fetch(
            `${API_URL}/expenses/monthly-summary`,
            {
                method: "GET"
            }
        );

        if (!response.ok) {
            throw new Error(
                `Monthly summary request failed: ${response.status}`
            );
        }

        const monthlyData = await response.json();

        summaryContainer.innerHTML = "";

        if (!Array.isArray(monthlyData)) {
            throw new Error("Monthly summary response is not an array");
        }

        if (monthlyData.length === 0) {

            summaryContainer.textContent =
                "No monthly expenses available yet.";

            return;

        }

        monthlyData.forEach(function(item) {

            const monthCard = document.createElement("div");
            monthCard.className = "month-card";

            const monthName = document.createElement("h3");
            const [year, month] = item.month.split("-");

monthName.textContent = new Date(year, month - 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric"
});

            const monthTotal = document.createElement("p");
            monthTotal.textContent =
                "₹" + Number(item.total_amount).toFixed(2);

            monthCard.appendChild(monthName);
            monthCard.appendChild(monthTotal);

            summaryContainer.appendChild(monthCard);

        });

    } catch (error) {

        console.error("Monthly Summary Error:", error);

        summaryContainer.textContent =
            "Unable to load monthly summary.";

    }

}


// ==========================================
// STEP 12: LOAD EVERYTHING WHEN PAGE OPENS
// ==========================================

async function initializeDashboard() {

    await loadExpenses();
    await loadMonthlySummary();

}

initializeDashboard();
