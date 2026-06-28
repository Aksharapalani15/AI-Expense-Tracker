
=======
# 💰 AI Expense Tracker

An AI-powered full-stack Expense Tracker that helps users securely manage their income and expenses, visualize financial data through interactive dashboards, and receive intelligent spending insights.

---

## 🚀 Features

### 🔐 Authentication

- User Registration
- Secure Login
- JWT Authentication
- Password Encryption using bcrypt
- Individual user accounts

---

### 💳 Transaction Management

- Add Income
- Add Expense
- Categorize Transactions
- Edit Transactions
- Delete Transactions
- Transaction History
- Search Transactions

---

### 📊 Dashboard

- Current Balance
- Total Income
- Total Expenses
- Savings Rate
- Monthly Spending Trends
- Expense Breakdown (Pie Chart)
- Weekly Spending Analysis
- Financial Health Score

---

### 🤖 AI Insights

- Spending Trend Analysis
- Category-wise Expense Analysis
- Savings Prediction
- Personalized Financial Suggestions

---

## 🛠 Tech Stack

### Frontend

- React.js
- Vite
- Recharts
- React Icons
- Date-fns
- CSS

### Backend

- Node.js
- Express.js
- JWT Authentication
- bcrypt

### Database

- MySQL

---

## 📂 Project Structure

```
Frontend/
│
├── components/
├── pages/
├── Dashboard.jsx
├── Login.jsx
└── App.jsx

Backend/
│
├── controllers/
├── routes/
├── config/
├── server.js
└── package.json
```

---

## 🔐 Authentication Flow

```
User Login
      │
      ▼
JWT Token Generated
      │
      ▼
Stored in Browser
      │
      ▼
Authorized API Requests
```

---

## 🗄 Database

Tables

- Users
- Transactions

Relationships

```
User (1)
    │
    │
    ▼
Transactions (Many)
```

---

## 📈 Dashboard Analytics

- Balance Overview
- Income vs Expense
- Monthly Trends
- Expense Categories
- Weekly Spending
- Financial Health Score

---

## 🚀 Future Improvements

- Budget Planning
- Monthly Goals
- Profile Management
- Export Reports (PDF)
- AI Chat Assistant
- Email Notifications
- Mobile Responsive Design
- Multi Currency Support
- Cloud Deployment

---



## ⚙ Installation

### Clone Repository

```bash
git clone https://github.com/Aksharapalani15/AI-Expense-Tracker.git
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
npm install
npm start
```

---

## 👩‍💻 Author

**Akshara P**

Computer Science Engineering Student

Interested in

- Full Stack Development
- Data Engineering
- Artificial Intelligence
- Cloud Computing

---

## ⭐ If you like this project

Please consider giving this repository a ⭐ on GitHub.
>>>>>>> e36331a82e37dc18f2f00c544ea77bf5771ace16
