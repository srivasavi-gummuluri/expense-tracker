# 💸 Expense Tracker

A simple web app to record your expenses, find them quickly and see how much you spend each month.

[**Open the live app**](https://expense-tracker-83gc.onrender.com) · [Report an issue](https://github.com/srivasavi-gummuluri/expense-tracker/issues)

> The app runs on a free server, so the first visit may take a minute to load.

## 📌 About

It is easy to lose track of small daily spending. This app keeps your expenses in one place and totals them by month. It was built as a first full-stack learning project.

## ✨ Features

| Feature | What it does |
| --- | --- |
| Add expense | Save a name, amount, category and date |
| Edit expense | Change the name, amount or category |
| Delete expense | Remove an entry after confirming |
| Search | Find expenses by name |
| Filter | Show one category at a time |
| Total | See the total of the expenses shown |
| Monthly summary | See spending for each month in ₹ |
| Private lists | Each browser keeps its own expenses |

## 🛠️ Tech Stack

| Part | Technology |
| --- | --- |
| User interface | HTML, CSS, JavaScript |
| Server | Python, FastAPI |
| App data | Browser localStorage |
| API database | SQLite |
| Hosting | Render |

## 🏗️ Architecture

```mermaid
flowchart LR
    U[User] --> B[Browser]
    R[FastAPI on Render] -->|Sends HTML, CSS, JS| B
    B <-->|Saves and reads expenses| L[(localStorage)]
```

## 🔄 Adding an Expense

```mermaid
flowchart TD
    A[Fill in the form] --> C[Click Add Expense]
    C --> D{Details valid?}
    D -->|No| E[Show a message]
    E --> A
    D -->|Yes| F[Save in the browser]
    F --> G[Update list and total]
    G --> H[Update monthly summary]
```

## 📊 Monthly Summary

```mermaid
flowchart LR
    A[Saved expenses] --> B[Read each date]
    B --> C[Group by month]
    C --> D[Add the amounts]
    D --> E[Show newest month first]
```

## 🔌 Backend API

The backend includes a REST API backed by SQLite. The current web page stores data in the browser and does not call this database.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/expenses` | List expenses |
| POST | `/expenses` | Add an expense |
| PUT | `/expenses/{expense_id}` | Update an expense |
| DELETE | `/expenses/{expense_id}` | Delete an expense |
| GET | `/expenses/monthly-summary` | Monthly totals |

## 📁 Project Structure

```text
expense-tracker/
├── backend/
│   ├── main.py          # FastAPI app and API routes
│   └── database.py      # SQLite connection and table
├── index.html           # Page structure
├── script.js            # App logic
├── style.css            # Design
└── requirements.txt     # Python packages
```

## 🚀 Run Locally

You need Python 3.10 or later and Git. In Windows PowerShell:

```powershell
git clone https://github.com/srivasavi-gummuluri/expense-tracker.git
cd expense-tracker
py -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
cd backend
fastapi dev main.py
```

Open http://127.0.0.1:8000 for the app, or http://127.0.0.1:8000/docs for the API documentation.

## ☁️ Deployment

| Setting | Value |
| --- | --- |
| Service type | Web Service |
| Build command | `pip install -r requirements.txt` |
| Start command | `cd backend && uvicorn main:app --host 0.0.0.0 --port $PORT` |

## ⚠️ Limitations

- Expenses do not sync between devices or browsers
- Clearing browser data deletes your expenses
- The backend API has no login, so don't send private data to it

## 📚 What I Learned

- Building and testing API endpoints with FastAPI
- Fixing a problem caused by old servers still running
- Using Git and GitHub
- Deploying a web app online

## 🔮 Future Improvements

- User login and a cloud database
- Spending charts
- Export to a file
- Editing an expense's date
