# Expense Tracker

A MERN app to record daily spending and see where the money goes.

## Features
- Register and log in
- Add and delete expenses
- Categories: Food, Travel, Books, Other
- Monthly total and category-wise totals

## Tech stack
React (Vite), Node.js, Express.js, MongoDB, JWT authentication

## Run locally
You need Node.js 18+ and MongoDB (local or Atlas).

1. In `server`, copy `.env.example` to `.env` and set `MONGO_URI` (database `expensetracker`) and `JWT_SECRET`.
2. Run `npm install` and `npm start`.
3. In a second terminal, go to `client`, run `npm install` and `npm run dev`.
4. Open http://localhost:5173.

## Deploy
- Backend on Render: root `server`, build `npm install`, start `npm start`, add `MONGO_URI` and `JWT_SECRET`.
- Frontend on Vercel: root `client`, set `VITE_API_URL` to `https://YOUR-SERVER/api`.
