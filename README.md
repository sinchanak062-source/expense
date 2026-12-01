# MERN Expense & Subscription Tracker

A beginner-friendly MERN single-page application based on the supplied **MERN Stack Project Guide: Personal Expense & Subscription Tracker**.

## Features

- Add expenses with title, amount, category, and date
- List transactions and filter by category
- Automatically calculate the total for the currently displayed transactions
- Edit and delete transactions
- MongoDB persistence through a Mongoose model
- Responsive frontend styling and basic validation/error messages

Categories: Food, Bills, Entertainment, Other.

## Project structure

```text
expense-tracker/
├── backend/
│   ├── models/
│   │   └── Expense.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
└── README.md
```

## Requirements

- Node.js and npm
- A MongoDB Atlas cluster (or another MongoDB connection URI)

## Setup and run

### 1. Configure MongoDB

1. Create a free MongoDB Atlas cluster.
2. Create a database user and allow your development IP address in Network Access.
3. Copy the MongoDB connection string.
4. In `backend`, copy `.env.example` to `.env` and replace the placeholder username/password with your own values.

Example `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/expenses?retryWrites=true&w=majority
```

Keep `.env` private. Do not commit or share your database credentials.

### 2. Start the backend

Open a terminal in the project root:

```bash
cd backend
npm install
npm run dev
```

The API starts at `http://localhost:5000` after it connects to MongoDB. You can check `http://localhost:5000/api/health`.

### 3. Start the frontend

Open a second terminal in the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

The frontend defaults to `http://localhost:5000/api/expenses`. To use a different backend URL, create `frontend/.env` with:

```env
VITE_API_URL=http://localhost:5000/api/expenses
```

Restart Vite after changing environment variables.

## API routes

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/expenses` | List expenses, newest date first |
| POST | `/api/expenses` | Create an expense |
| PUT | `/api/expenses/:id` | Update an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |
| GET | `/api/health` | Check that the backend is running |

## Notes

- The guide's example formats totals as USD (`$`). The app keeps that default; change the `currency` option in `frontend/src/App.jsx` if you want a different currency.
- The project intentionally does not include authentication, recurring billing automation, or deployment configuration, matching the scope of the supplied three-hour guide.
- If MongoDB does not connect, check the URI, database user credentials, IP access list, and network connection.
