# Café Vibe - Sales Management System

A comprehensive web-based sales management application for café operations, built with HTML, CSS, and JavaScript.

## Features

### Authentication
- **Admin Login**: Full access to all features
  - Username: `admin`
  - Password: `admin123`
- **Cashier Login**: Access to POS system
  - Username: `cashier`
  - Password: `cashier123`

### Admin Features
- **Dashboard**: Overview of sales, expenses, and profits
- **Product Management**: Create and manage products with categories, subcategories, and variants
- **Income Management**: Track daily sales and event income
- **Expense Management**: Log daily, fixed, and other expenses
- **Profit Sharing**: Manage stakeholder profit distribution

### Cashier Features
- **Point of Sale (POS)**: Process orders with product selection, quantity management, and discount application

## Project Structure

```
Cafevibe/
├── index.html              # Dashboard/Home page
├── login.html              # Login page
├── pos.html                # Point of Sale system
├── products.html           # Product management
├── income.html             # Income management
├── expenses.html           # Expense management
├── profit-sharing.html     # Profit sharing
├── styles/
│   └── main.css           # Main stylesheet
└── scripts/
    ├── app.js             # Main application logic
    ├── auth.js            # Authentication system
    ├── products.js        # Product management
    └── pos.js             # POS system
```

## Data Storage

All data is stored in the browser's `localStorage`, including:
- Products and categories
- Sales and orders
- Expenses
- Event income
- Stakeholder information

## Deployment to GitHub & Vercel

### Step 1: Initialize Git Repository

```bash
git init
git add .
git commit -m "Initial commit: Café Vibe Sales Management System"
```

### Step 2: Create GitHub Repository

1. Go to [GitHub](https://github.com) and create a new repository
2. Name it `cafe-vibe` (or your preferred name)
3. **Do NOT** initialize with README, .gitignore, or license

### Step 3: Push to GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/cafe-vibe.git
git branch -M main
git push -u origin main
```

### Step 4: Deploy to Vercel

1. Go to [Vercel](https://vercel.com)
2. Sign in with your GitHub account
3. Click "Add New Project"
4. Import your `cafe-vibe` repository
5. Configure the project:
   - **Framework Preset**: Other
   - **Root Directory**: `./`
   - **Build Command**: (leave empty)
   - **Output Directory**: (leave empty)
6. Click "Deploy"

### Step 5: Access Your Live Site

After deployment, Vercel will provide you with a URL like:
`https://cafe-vibe.vercel.app`

## Local Development

Simply open `login.html` in a web browser. No build process or server required.

## Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari
- Modern mobile browsers

## Default Credentials

**Admin:**
- Username: `admin`
- Password: `admin123`

**Cashier:**
- Username: `cashier`
- Password: `cashier123`

## Notes

- All data is stored locally in the browser
- Session expires after 8 hours of inactivity
- Data persists across browser sessions
- For production use, consider implementing a backend database

## License

This project is provided as-is for café management purposes.

