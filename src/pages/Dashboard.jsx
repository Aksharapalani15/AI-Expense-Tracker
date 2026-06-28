// Dashboard.jsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
   BarChart, Bar, Cell, ComposedChart, Area,PieChart,Pie
} from 'recharts';
import {
  FaWallet, FaArrowUp, FaArrowDown, FaPlus, FaEdit, FaTrash, FaSearch,
  FaBell, FaUserCircle, FaSun, FaMoon, FaRobot, FaChartPie, FaChartLine,
  FaFire, FaCalendarAlt, FaStickyNote, FaDollarSign, FaCreditCard,
  FaHome, FaUtensils, FaShoppingBag, FaFilm, FaHeartbeat, FaGraduationCap,
  FaLightbulb, FaHome as FaHouse, FaPlane, FaBriefcase, FaChartBar,
  FaFilePdf, FaDownload, FaCog, FaSignOutAlt, FaBars, FaTimes,
  FaTrophy, FaShieldAlt, FaClock, FaCoins, FaPercentage, FaUser
} from 'react-icons/fa';
import { format, subDays, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, parseISO, differenceInDays } from 'date-fns';
import './Dashboard.css';

// Initial state for transactions
const initialTransactions = [
  {
    id: 1,
    type: 'income',
    category: 'Salary',
    amount: 5000,
    date: new Date().toISOString().split('T')[0],
    notes: 'Monthly salary',
  },
  {
    id: 2,
    type: 'expense',
    category: 'Food',
    amount: 450,
    date: new Date().toISOString().split('T')[0],
    notes: 'Groceries',
  },
  {
    id: 3,
    type: 'expense',
    category: 'Transportation',
    amount: 120,
    date: new Date().toISOString().split('T')[0],
    notes: 'Bus fare',
  },
  {
    id: 4,
    type: 'expense',
    category: 'Shopping',
    amount: 250,
    date: subDays(new Date(), 2).toISOString().split('T')[0],
    notes: 'Clothes',
  },
  {
    id: 5,
    type: 'income',
    category: 'Freelance',
    amount: 1200,
    date: subDays(new Date(), 3).toISOString().split('T')[0],
    notes: 'Design project',
  }
];

const Dashboard = () => {
  // State
  const [transactions, setTransactions] = useState([]);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [showAddTransaction, setShowAddTransaction] = useState(true);
  const [isDark, setIsDark] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingTransaction, setEditingTransaction] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    type: 'expense',
    category: 'Food',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  useEffect(() => {

    const fetchTransactions = async () => {

        const user = JSON.parse(localStorage.getItem("user"));

        const response = await fetch(
            `http://localhost:5000/api/transactions/${user.id}`
        );

        const data = await response.json();

        setTransactions(data);

    };

    fetchTransactions();

}, []);

  // Save to localStorage whenever transactions change
  

  // Derived data - all calculated from transactions
  const totalIncome = useMemo(() => {
    return transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }, [transactions]);

  const totalExpenses = useMemo(() => {
    return transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }, [transactions]);

  const balance = totalIncome - totalExpenses;

  const savingsRate = useMemo(() => {
    if (totalIncome === 0) return 0;
    const savings = totalIncome - totalExpenses;
    return Math.round((savings / totalIncome) * 100);
  }, [totalIncome, totalExpenses]);

  // Monthly data for charts
  const monthlyData = useMemo(() => {
    const months = {};
    transactions.forEach(t => {
      const month = format(new Date(t.date), 'MMM');
      if (!months[month]) {
        months[month] = { month, income: 0, expenses: 0 };
      }
      if (t.type === 'income') {
        months[month].income += Number(t.amount);
      } else {
        months[month].expenses += Number(t.amount);
      }
    });
    return Object.values(months).slice(-6);
  }, [transactions]);

  // Category breakdown
  const categoryData = useMemo(() => {
    const categories = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        if (!categories[t.category]) {
          categories[t.category] = 0;
        }
        categories[t.category] += Number(t.amount);
      });
    return Object.entries(categories).map(([name, value]) => ({
      name,
      value
    }));
  }, [transactions]);

  // Weekly spending pattern
  const weeklyData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const spending = days.map(day => ({ day, amount: 0 }));
    
    const now = new Date();
    const weekStart = subDays(now, 6);
    
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const date = new Date(t.date);
        if (date >= weekStart && date <= now) {
          const dayIndex = date.getDay();
          spending[dayIndex].amount += Number(t.amount);
        }
      });
    
    return spending;
  }, [transactions]);

  // Top spending categories
  const topCategories = useMemo(() => {
    return [...categoryData]
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [categoryData]);

  // Financial Health Score
  const healthScore = useMemo(() => {
    let score = 0;
    // Savings rate (max 40 points)
    score += Math.min(savingsRate / 2.5, 40);
    // Expense ratio (max 30 points)
    if (totalIncome > 0) {
      const expenseRatio = (totalExpenses / totalIncome) * 100;
      score += Math.max(0, 30 - (expenseRatio - 40));
    }
    // Income consistency (max 30 points)
    const incomes = transactions.filter(t => t.type === 'income');
    if (incomes.length > 1) {
      const amounts = incomes.map(t => Number(t.amount));
      const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;
      const variance = amounts.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / amounts.length;
      const consistency = Math.max(0, 30 - variance / 100);
      score += Math.min(consistency, 30);
    }
    return Math.min(Math.round(score), 100);
  }, [savingsRate, totalIncome, totalExpenses, transactions]);

  // AI Insights
  const insights = useMemo(() => {
    const generatedInsights = [];
    
    // Spending trend analysis
    if (transactions.length > 0) {
      const now = new Date();
      const thisMonth = transactions.filter(t => {
        const date = new Date(t.date);
        return isSameMonth(date, now) && t.type === 'expense';
      });
      const lastMonth = transactions.filter(t => {
        const date = new Date(t.date);
        return isSameMonth(date, subMonths(now, 1)) && t.type === 'expense';
      });
      
      const thisMonthTotal = thisMonth.reduce((sum, t) => sum + Number(t.amount), 0);
      const lastMonthTotal = lastMonth.reduce((sum, t) => sum + Number(t.amount), 0);
      
      if (lastMonthTotal > 0) {
        const change = ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100;
        if (change > 5) {
          generatedInsights.push(`Your spending increased by ${Math.round(change)}% compared to last month. Consider reviewing your expenses.`);
        } else if (change < -5) {
          generatedInsights.push(`Great job! Your spending decreased by ${Math.round(Math.abs(change))}% compared to last month.`);
        }
      }
    }

    // Category insights
    if (categoryData.length > 0) {
      const topCategory = categoryData.reduce((a, b) => a.value > b.value ? a : b);
      generatedInsights.push(`Your highest spending category is ${topCategory.name} with spending of ₹${topCategory.value.toFixed(2)}.`);
    }

    // Savings prediction
    if (totalIncome > 0 && transactions.length > 0) {
      const avgDailyExpense = totalExpenses / 30;
      const daysInMonth = 30;
      const projectedExpenses = avgDailyExpense * daysInMonth;
      const projectedSavings = totalIncome - projectedExpenses;
      if (projectedSavings > 0) {
        generatedInsights.push(`Projected savings this month: ${projectedSavings.toFixed(2)}.`);
      }
    }

    // Discretionary spending suggestion
    const discretionaryCategories = ['Shopping', 'Entertainment', 'Travel'];
    const discretionarySpending = transactions
      .filter(t => t.type === 'expense' && discretionaryCategories.includes(t.category))
      .reduce((sum, t) => sum + Number(t.amount), 0);
    
    if (discretionarySpending > 200) {
      generatedInsights.push(`You could save ${Math.round(discretionarySpending * 0.15)} by reducing discretionary spending.`);
    }

    if (generatedInsights.length === 0) {
      generatedInsights.push('Start adding transactions to receive personalized AI insights!');
    }

    return generatedInsights;
  }, [transactions, categoryData, totalIncome, totalExpenses]);

  // Handlers
  const handleAddTransaction = async (e) => {
  e.preventDefault();

  const amount = Number(formData.amount);

  if (!amount || amount <= 0) {
    alert("Please enter a valid amount");
    return;
  }

  try {
    const user = JSON.parse(localStorage.getItem("user"));

    const response = await fetch("http://localhost:5000/api/transactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_id: user.id,
        type: formData.type,
        category: formData.category,
        amount: amount,
        date: formData.date,
        notes: formData.notes || "",
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message);
    }

    alert(data.message);

    // Temporary: show immediately in UI
    const newTransaction = {
      id: Date.now(),
      user_id: user.id,
      type: formData.type,
      category: formData.category,
      amount: amount,
      date: formData.date,
      notes: formData.notes || "",
    };

    setTransactions([...transactions, newTransaction]);

    setFormData({
      type: "expense",
      category: "Food",
      amount: "",
      date: new Date().toISOString().split("T")[0],
      notes: "",
    });

    setEditingTransaction(null);

  } catch (err) {
    alert(err.message);
  }
};

    

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction);
    setFormData({
      type: transaction.type,
      category: transaction.category,
      amount: transaction.amount.toString(),
      date: transaction.date,
      notes: transaction.notes || ''
    });
    setShowAddTransaction(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      setTransactions(transactions.filter(t => t.id !== id));
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Filtered transactions for display
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter(t => 
        t.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.type.includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [transactions, searchTerm]);

  // Chart colors
  const COLORS = ['#3B82F6', '#60A5FA', '#2563EB', '#93C5FD', '#1E40AF', '#3B82F6', '#60A5FA', '#2563EB', '#93C5FD', '#1E40AF'];

  // Render pages
  const renderDashboard = () => (
    <div className="dashboard-content">
      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="summary-card blue-glow">
          <div className="card-header">
            <span className="card-title">Current Balance</span>
            <FaWallet className="card-icon" />
          </div>
          <div className="card-value">${balance.toFixed(2)}</div>
          <div className="card-trend">
            <span className={`trend ${balance >= 0 ? 'positive' : 'negative'}`}>
              {balance >= 0 ? <FaArrowUp /> : <FaArrowDown />}
              {balance >= 0 ? 'Positive' : 'Negative'}
            </span>
          </div>
        </div>

        <div className="summary-card blue-glow">
          <div className="card-header">
            <span className="card-title">Total Income</span>
            <FaArrowUp className="card-icon income" />
          </div>
          <div className="card-value">${totalIncome.toFixed(2)}</div>
          <div className="card-trend">
            <span className="trend positive">
              <FaArrowUp /> +{transactions.filter(t => t.type === 'income').length} transactions
            </span>
          </div>
        </div>

        <div className="summary-card blue-glow">
          <div className="card-header">
            <span className="card-title">Total Expenses</span>
            <FaArrowDown className="card-icon expense" />
          </div>
          <div className="card-value">${totalExpenses.toFixed(2)}</div>
          <div className="card-trend">
            <span className="trend negative">
              <FaArrowDown /> {transactions.filter(t => t.type === 'expense').length} transactions
            </span>
          </div>
        </div>

        <div className="summary-card blue-glow">
          <div className="card-header">
            <span className="card-title">Savings Rate</span>
            <FaPercentage className="card-icon" />
          </div>
          <div className="card-value">{savingsRate}%</div>
          <div className="card-trend">
            <span className={`trend ${savingsRate >= 20 ? 'positive' : 'negative'}`}>
              {savingsRate >= 20 ? 'Good savings rate' : 'Consider saving more'}
            </span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-grid">
        <div className="chart-card blue-glow">
          <h3>Monthly Spending Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a2332" />
              <XAxis dataKey="month" stroke="#8899aa" />
              <YAxis stroke="#8899aa" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0B0F19', border: '1px solid #3B82F6' }}
                labelStyle={{ color: '#3B82F6' }}
              />
              <Legend />
              <Line type="monotone" dataKey="income" stroke="#3B82F6" strokeWidth={2} dot={{ fill: '#3B82F6' }} />
              <Line type="monotone" dataKey="expenses" stroke="#EF4444" strokeWidth={2} dot={{ fill: '#EF4444' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

       <div className="chart-card blue-glow">
        <h3>Expense Breakdown</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
            data={categoryData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            label
        
          >
            {categoryData.map((entry, index) => (
              <Cell
              key={`cell-${index}`}
              fill={COLORS[index % COLORS.length]}
            />
          ))}
            </Pie>

            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

        <div className="chart-card blue-glow">
          <h3>Income vs Expenses</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a2332" />
              <XAxis dataKey="month" stroke="#8899aa" />
              <YAxis stroke="#8899aa" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0B0F19', border: '1px solid #3B82F6' }}
                labelStyle={{ color: '#3B82F6' }}
              />
              <Legend />
              <Bar dataKey="income" fill="#3B82F6" />
              <Bar dataKey="expenses" fill="#EF4444" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card blue-glow">
          <h3>Weekly Spending Pattern</h3>
          <div className="heatmap">
            {weeklyData.map((day, index) => (
              <div key={index} className="heatmap-cell">
                <div 
                  className="heatmap-bar"
                  style={{
                    height: `${(day.amount / Math.max(...weeklyData.map(d => d.amount), 1)) * 100}%`,
                    backgroundColor: day.amount > 0 ? '#3B82F6' : '#1a2332'
                  }}
                />
                <span className="heatmap-label">{day.day}</span>
                <span className="heatmap-value">${day.amount.toFixed(0)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Categories & Health Score */}
      <div className="insights-grid">
        <div className="insight-card blue-glow">
          <h3>Top Spending Categories</h3>
          <div className="category-list">
            {topCategories.map((cat, index) => (
              <div key={index} className="category-item">
                <span className="category-name">{cat.name}</span>
                <div className="category-bar">
                  <div 
                    className="category-bar-fill"
                    style={{ 
                      width: `${(cat.value / topCategories[0]?.value) * 100}%`,
                      backgroundColor: COLORS[index % COLORS.length]
                    }}
                  />
                </div>
                <span className="category-amount">${cat.value.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="insight-card blue-glow">
          <h3>Financial Health Score</h3>
          <div className="health-score">
            <div className="score-circle">
              <svg width="120" height="120">
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="none"
                  stroke="#1a2332"
                  strokeWidth="12"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="12"
                  strokeDasharray={`${(healthScore / 100) * 339.292} 339.292`}
                  strokeLinecap="round"
                  transform="rotate(-90 60 60)"
                />
              </svg>
              <div className="score-text">
                <span className="score-number">{healthScore}</span>
                <span className="score-label">/ 100</span>
              </div>
            </div>
            <div className="score-metrics">
              <div className="metric">
                <span>Savings Rate</span>
                <span className="metric-value">{savingsRate}%</span>
              </div>
              <div className="metric">
                <span>Income</span>
                <span className="metric-value">${totalIncome.toFixed(2)}</span>
              </div>
              <div className="metric">
                <span>Expenses</span>
                <span className="metric-value">${totalExpenses.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAIInsights = () => (
    <div className="ai-insights-page">
      <div className="ai-header">
        <div className="ai-avatar">
          <FaRobot size={48} color="#3B82F6" />
        </div>
        <h2>AI Financial Insights</h2>
        <p>Personalized insights based on your transaction history</p>
      </div>
      <div className="insights-list">
        {insights.map((insight, index) => (
          <div key={index} className="insight-item blue-glow">
            <div className="insight-icon">
              <FaRobot />
            </div>
            <p>{insight}</p>
          </div>
        ))}
      </div>
    </div>
  );

  

  return (
    <div className={`dashboard-container ${isDark ? 'dark' : 'light'}`}>
      {/* Sidebar */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <div className="logo">
            <FaRobot size={24} color="#3B82F6" />
            <span>AI Expense Tracker</span>
          </div>
          <button className="hamburger" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
            {isSidebarOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${currentPage === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentPage('dashboard')}
          >
            <FaChartPie />
            <span>Dashboard</span>
          </button>
          <button 
            className={`nav-item ${currentPage === 'insights' ? 'active' : ''}`}
            onClick={() => setCurrentPage('insights')}
          >
            <FaRobot />
            <span>AI Insights</span>
          </button>
          
            
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Header */}
        <header className="header">
          <div className="header-left">
            <button className="hamburger-mobile" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
              <FaBars />
            </button>
            <div className="search-bar">
              <FaSearch />
              <input 
                type="text" 
                placeholder="Search transactions..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="header-right">
            <span className="date-time">
              {format(new Date(), 'EEEE, MMMM d, yyyy HH:mm')}
            </span>
            <button className="theme-toggle" onClick={() => setIsDark(!isDark)}>
              {isDark ? <FaSun /> : <FaMoon />}
            </button>
            
            
          </div>
        </header>

        {/* Content Area */}
        <div className="content-area">
          {/* Add Transaction Section */}
          {currentPage === 'dashboard' && (
            <div className={`add-transaction-section ${showAddTransaction ? 'expanded' : ''}`}>
              <div className="add-transaction-header" onClick={() => setShowAddTransaction(!showAddTransaction)}>
                <h3>
                  <FaPlus className={showAddTransaction ? 'rotated' : ''} />
                  {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
                </h3>
              </div>
              {showAddTransaction && (
                <form onSubmit={handleAddTransaction} className="add-transaction-form">
                  <div className="form-group">
                    <label>Type</label>
                    <select name="type" value={formData.type} onChange={handleFormChange}>
                      <option value="income">Income</option>
                      <option value="expense">Expense</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Category</label>
                    <select name="category" value={formData.category} onChange={handleFormChange}>
                      {formData.type === 'income' ? (
                        ['Salary', 'Freelance', 'Business', 'Investment', 'Others'].map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))
                      ) : (
                        ['Food', 'Transportation', 'Shopping', 'Entertainment', 'Healthcare', 'Education', 'Bills', 'Rent', 'Travel', 'Others'].map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))
                      )}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Amount (₹)</label>
                    <input
                      type="number"
                      name="amount"
                      value={formData.amount}
                      onChange={handleFormChange}
                      placeholder="0.00"
                      step="0.01"
                      min="0.01"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Date</label>
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleFormChange}
                      required
                    />
                  </div>
                  <div className="form-group full-width">
                    <label>Notes</label>
                    <input
                      type="text"
                      name="notes"
                      value={formData.notes}
                      onChange={handleFormChange}
                      placeholder="Add a note..."
                    />
                  </div>
                  <button type="submit" className="btn-primary full-width">
                    {editingTransaction ? 'Update Transaction' : 'Add Transaction'}
                  </button>
                  {editingTransaction && (
                    <button 
                      type="button" 
                      className="btn-secondary full-width"
                      onClick={() => {
                        setEditingTransaction(null);
                        setFormData({
                          type: 'expense',
                          category: 'Food',
                          amount: '',
                          date: new Date().toISOString().split('T')[0],
                          notes: ''
                        });
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                </form>
              )}
            </div>
          )}

          {/* Page Content */}
          {currentPage === 'dashboard' && renderDashboard()}
          {currentPage === 'insights' && renderAIInsights()}
          

          {/* Recent Transactions */}
          {currentPage === 'dashboard' && (
            <div className="recent-transactions blue-glow">
              <h3>Recent Transactions</h3>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Category</th>
                      <th>Type</th>
                      <th>Amount</th>
                      <th>Notes</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.slice(0, 10).map((transaction) => (
                      <tr key={transaction.id}>
                        <td>{format(new Date(transaction.date), 'MMM d, yyyy')}</td>
                        <td>{transaction.category}</td>
                        <td>
                          <span className={`type-badge ${transaction.type}`}>
                            {transaction.type}
                          </span>
                        </td>
                        <td className={transaction.type === 'income' ? 'income-amount' : 'expense-amount'}>
                          ${Number(transaction.amount).toFixed(2)}
                        </td>
                        <td>{transaction.notes || '-'}</td>
                        <td>
                          <button className="action-btn edit" onClick={() => handleEdit(transaction)}>
                            <FaEdit />
                          </button>
                          <button className="action-btn delete" onClick={() => handleDelete(transaction.id)}>
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;