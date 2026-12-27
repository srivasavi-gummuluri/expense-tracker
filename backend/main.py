
from datetime import date as Date
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from database import get_db_connection

app = FastAPI()

# Connect frontend with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Expense data structure
class Expense(BaseModel):
    name: str
    amount: float
    category: str
    date: Date | None = None

# Home API
# Show the Expense Tracker page
from pathlib import Path
from fastapi.responses import FileResponse

PROJECT_FOLDER = Path(__file__).resolve().parent.parent


@app.get("/")
def home():
    return FileResponse(PROJECT_FOLDER / "index.html")


@app.get("/script.js")
def script_file():
    return FileResponse(PROJECT_FOLDER / "script.js")


@app.get("/style.css")
def style_file():
    return FileResponse(PROJECT_FOLDER / "style.css")


# Add a new expense
# Add a new expense
@app.post("/expenses")
def add_expense(expense: Expense):
    connection = get_db_connection()

    expense_date = str(expense.date or Date.today())

    cursor = connection.execute(
        """
        INSERT INTO expenses (name, amount, category, date)
        VALUES (?, ?, ?, ?)
        """,
        (expense.name, expense.amount, expense.category, expense_date)
    )

    connection.commit()
    expense_id = cursor.lastrowid
    connection.close()

    return {
        "message": "Expense saved successfully!",
        "id": expense_id,
        "name": expense.name,
        "amount": expense.amount,
        "category": expense.category,
        "date": expense_date
    }


# Get all expenses
@app.get("/expenses")
def get_expenses():
    connection = get_db_connection()

    rows = connection.execute(
        "SELECT * FROM expenses ORDER BY id DESC"
    ).fetchall()

    connection.close()

    return [dict(row) for row in rows]


# Delete an expense
@app.delete("/expenses/{expense_id}")
def delete_expense(expense_id: int):
    connection = get_db_connection()

    cursor = connection.execute(
        "DELETE FROM expenses WHERE id = ?",
        (expense_id,)
    )

    connection.commit()

    if cursor.rowcount == 0:
        connection.close()
        raise HTTPException(
            status_code=404,
            detail="Expense not found"
        )

    connection.close()

    return {"message": "Expense deleted successfully!"}


# Update an existing expense
# Update an existing expense
@app.put("/expenses/{expense_id}")
def update_expense(expense_id: int, expense: Expense):
    connection = get_db_connection()

    cursor = connection.execute(
        """
        UPDATE expenses
        SET name = ?, amount = ?, category = ?, date = COALESCE(?, date)
        WHERE id = ?
        """,
        (
            expense.name,
            expense.amount,
            expense.category,
            str(expense.date) if expense.date else None,
            expense_id
        )
    )

    connection.commit()

    if cursor.rowcount == 0:
        connection.close()
        raise HTTPException(
            status_code=404,
            detail="Expense not found"
        )

    connection.close()

    return {"message": "Expense updated successfully!"}

# Monthly Expense Summary API
@app.get("/expenses/monthly-summary")
def monthly_summary():
    connection = get_db_connection()

    rows = connection.execute("""
        SELECT
            strftime('%Y-%m', date) AS month,
            SUM(amount) AS total_amount
        FROM expenses
        GROUP BY strftime('%Y-%m', date)
        ORDER BY month DESC
    """).fetchall()

    connection.close()

    return [dict(row) for row in rows]
