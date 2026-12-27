

import sqlite3

def get_db_connection():
    connection = sqlite3.connect("expenses.db")
    connection.row_factory = sqlite3.Row
    return connection


def create_table():
    connection = get_db_connection()

    # Create expenses table with a date column
    connection.execute("""
        CREATE TABLE IF NOT EXISTS expenses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            amount REAL NOT NULL,
            category TEXT NOT NULL,
            date TEXT NOT NULL DEFAULT CURRENT_DATE
        )
    """)

    # Check whether the date column already exists
    columns = connection.execute(
        "PRAGMA table_info(expenses)"
    ).fetchall()

    column_names = [column["name"] for column in columns]

    # Add date column to an older database
    if "date" not in column_names:
        connection.execute(
            "ALTER TABLE expenses ADD COLUMN date TEXT"
        )

        # Give existing expenses today's date
        connection.execute("""
            UPDATE expenses
            SET date = date('now')
            WHERE date IS NULL OR date = ''
        """)

    connection.commit()
    connection.close()


create_table()
