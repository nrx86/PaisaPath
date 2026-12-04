
# 💸 PaisaPath – Smarter Financial Management for Students

<p align="center">
  <strong>Track Better. Budget Smarter. Save with Purpose.</strong>
</p>

<p align="center">
  A student-focused personal finance management platform designed to make everyday money management simpler, smarter and more accessible.
</p>

<p align="center">
  <a href="https://paisa-path-gamma.vercel.app/">Live Demo</a> •
  <a href="https://github.com/nrx86/PaisaPath">GitHub Repository</a>
</p>

---

## 📌 Table of Contents

- [About the Project](#-about-the-project)
- [The Problem](#-the-problem)
- [Our Solution](#-our-solution)
- [Key Features](#-key-features)
- [Technology Stack](#-technology-stack)
- [How PaisaPath Works](#-how-paisapath-works)
- [Application Architecture](#-application-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Configuration](#-environment-configuration)
- [Supabase Configuration](#-supabase-configuration)
- [Running the Project](#-running-the-project)
- [Deployment](#-deployment)
- [Security Considerations](#-security-considerations)
- [Future Scope](#-future-scope)
- [Team](#-team)
- [Event](#-event)

---

## 🚀 About the Project

**PaisaPath** is a personal finance management web application built specifically with students in mind.

For many students, managing money means balancing pocket money, everyday expenses, monthly budgets and personal savings goals. However, without proper financial tracking, it becomes difficult to understand spending habits and make informed financial decisions.

PaisaPath brings these activities together in one platform.

Users can record income and expenses, create monthly budgets, track savings goals, analyse their spending patterns and evaluate planned purchases through an interactive feature called **"Can I Afford This?"**

Our objective is to encourage financial awareness and help students develop healthier money-management habits.

## ❗ The Problem

Students often face difficulties managing limited financial resources.

Some common challenges include:

- Difficulty tracking daily expenses.
- Lack of awareness about where money is being spent.
- Poor monthly budgeting habits.
- Difficulty maintaining consistent savings goals.
- Uncertainty about whether a planned purchase fits their available finances.
- Lack of simple, student-oriented financial management tools.

Traditional expense trackers mainly focus on recording transactions. Students also need tools that help them plan ahead and evaluate spending decisions.

## 💡 Our Solution

PaisaPath provides a centralised financial management platform that combines expense tracking, budgeting, savings management and purchase decision support.

Instead of maintaining separate records or manually calculating expenses, users can manage their financial activities through a single dashboard.

The platform focuses on three simple objectives:

1. **Track Better** – Understand income and expenses.
2. **Budget Smarter** – Plan spending and monitor limits.
3. **Save with Purpose** – Set financial goals and make thoughtful purchasing decisions.

---

## ✨ Key Features

### 1. 🔐 User Authentication

- User registration and login.
- Email and password authentication.
- Supabase authentication integration.
- User-specific financial data access.

### 2. 📊 Personal Financial Dashboard

The dashboard provides a consolidated overview of a user's financial activity.

Users can view:

- Current recorded balance.
- Total income.
- Total expenses.
- Net savings.
- Expense category breakdown.
- Highest spending category.
- Recent transactions.

The dashboard helps users understand their financial position at a glance.

### 3. 💳 Income and Expense Tracking

The Transactions section allows users to maintain a record of their financial activities.

Features include:

- Add income transactions.
- Record daily expenses.
- Select transaction categories.
- Edit existing transactions.
- Delete transactions.
- Filter income and expenses.
- View transaction history.

Supported categories include:

- Food
- Travel
- Shopping
- Education
- Entertainment
- Health
- Other

### 4. 🎯 Monthly Budget Management

PaisaPath allows users to plan their monthly spending through category-based budgets.

Users can:

- Set monthly category budgets.
- Monitor spending against allocated amounts.
- View total budget allocation.
- Track remaining budget.
- Identify categories approaching their limits.
- Identify categories where spending has exceeded the budget.

Budget indicators help users understand whether their spending is within the planned limits.

### 5. 💰 Savings Goals

Saving becomes easier when users have a clear target.

The Savings Goals section allows users to:

- Create personal savings goals.
- Set target amounts.
- Add an initial saved amount.
- Set an optional deadline.
- Add contributions towards existing goals.
- Monitor savings progress.
- Delete goals when required.

Users can track their progress towards individual goals as well as their overall savings targets.

### 6. 📈 Financial Insights and Analytics

The Insights section converts recorded financial information into visual summaries.

It includes:

- Income versus expense comparison.
- Net savings overview.
- Category-wise expense distribution.
- Monthly expense trends.
- Highest spending category.
- Month-on-month spending comparison when sufficient records are available.
- Rule-based unusual-expense indicators.

Charts are implemented using Chart.js and React Chart.js integration.

These insights help users identify spending patterns and make more informed financial decisions.

### 7. 🧠 Can I Afford This? – Smart Purchase Decision Tool

One of the key features of PaisaPath is **Can I Afford This?**

Students frequently face situations where they want to purchase something but are unsure whether it fits their available finances.

This feature helps users evaluate a planned purchase before making a decision.

The assessment considers relevant financial information such as:

- Recorded financial balance.
- Amounts reserved for essentials.
- Planned savings.
- Upcoming commitments.
- Category-wise budget availability.
- Whether a purchase is one-time or recurring.

Based on the assessment, the application provides decision indicators such as:

- **Affordable**
- **Wait**
- **Review**
- **Not Recommended**

It also provides explanatory guidance to help users understand the assessment.

The feature includes commitment management for recording upcoming and recurring payments.

**What makes it different?**

PaisaPath goes beyond simply recording past expenses. It also provides a way to evaluate planned purchases using the financial information available in the application.

The assessment is rule-based and depends on accurate user-entered information. It is a budgeting aid, not a guarantee of affordability or professional financial advice.

### 8. ⚙️ Preferences and Personalisation

The Preferences section allows users to manage application settings.

It includes:

- Opening balance configuration.
- Application appearance settings.
- Light mode.
- Dark mode.
- Personalised application experience.

The selected appearance is saved in the browser's local storage.

---

## 🛠️ Technology Stack

PaisaPath is developed using modern web technologies.

| Technology | Purpose |
|---|---|
| React 19 | Frontend user interface |
| Vite 8 | Development server and build tool |
| JavaScript | Application logic |
| Supabase | Authentication and database services |
| Supabase JS | Backend integration |
| Chart.js | Data visualisation |
| React Chart.js 2 | Chart integration with React |
| CSS | Styling and responsive interface |
| Vercel | Application deployment |
| Git & GitHub | Version control and collaboration |

---

## 🔄 How PaisaPath Works

The general application workflow is:

1. A user registers or logs into the application.
2. The dashboard displays their recorded financial overview.
3. The user adds income and expense transactions.
4. The application updates financial summaries.
5. The user creates category-wise monthly budgets.
6. The user creates savings goals and tracks contributions.
7. Insights analyse the available transaction records.
8. The Can I Afford This? feature evaluates planned purchases.
9. Preferences allow users to customise their experience.

---

## 🏗️ Application Architecture

PaisaPath follows a React-based single-page application architecture.

### Frontend

The frontend is built with React and divided into reusable components and individual application pages.

### State Management

React Context is used to share transaction and budget data across relevant application sections.

### Backend and Database

Supabase provides authentication and database services.

### Data Visualisation

Chart.js is used to display financial information through graphical representations.

### Deployment

The production application is hosted on Vercel.

---

## 📁 Project Structure

The primary application structure is organised as follows:

```text
PaisaPath/
│
├── public/
│
├── src/
│   ├── assets/
│   │
│   ├── context/
│   │   ├── TransactionContext.jsx
│   │   └── BudgetContext.jsx
│   │
│   ├── lib/
│   │   └── supabaseClient.js
│   │
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Transactions.jsx
│   │   ├── TransactionDetails.jsx
│   │   ├── Budgets.jsx
│   │   ├── SavingsGoals.jsx
│   │   ├── Insights.jsx
│   │   ├── CanIAfford.jsx
│   │   └── Preferences.jsx
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

## 💻 Getting Started

Follow these steps to run PaisaPath locally.

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Git
- A Supabase account and configured project

### Step 1: Clone the Repository

```bash
git clone https://github.com/nrx86/PaisaPath.git
```

### Step 2: Navigate to the Project

```bash
cd PaisaPath
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment Variables

Create a `.env.local` file in the root directory.

Add the following:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Replace the placeholder values with the credentials from your Supabase project.

### Step 5: Start the Development Server

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

---

## 🔑 Environment Configuration

PaisaPath requires the following environment variables:

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |

**Important:** Never expose a Supabase service-role key or database password in frontend environment variables.

Only the publishable key should be used in the browser, with appropriate database security policies configured.

---

## 🗄️ Supabase Configuration

PaisaPath uses Supabase for authentication and persistent data storage.

The application references the following data entities:

| Table | Purpose |
|---|---|
| `profiles` | User profile and opening balance |
| `transactions` | Income and expense records |
| `budgets` | Monthly category budgets |
| `savings_goals` | Savings targets and contributions |
| `commitments` | Upcoming and recurring payments |

The application expects user-specific records to be associated with the authenticated user's ID.

### Important Database Configuration

- Enable email/password authentication.
- Configure the required database tables and columns.
- Ensure each user has a corresponding profile record.
- Enable Row Level Security (RLS) on user-data tables.
- Create policies restricting access to records belonging to the authenticated user.
- Test access using separate user accounts.

The table names above describe the entities referenced by the application. Configure the actual schema and policies in your Supabase project before running your own instance.

---

## ▶️ Running the Project

The following npm commands are available:

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates a production build |
| `npm run preview` | Previews the production build |
| `npm run lint` | Runs ESLint checks |

Before deployment, run:

```bash
npm run lint
npm run build
```

---

## 🌐 Deployment

PaisaPath is deployed using Vercel.

### Live Application

**https://paisa-path-gamma.vercel.app/**

### Deploy Your Own Version

1. Push the project to a GitHub repository.
2. Import the repository into Vercel.
3. Configure the build command:

```bash
npm run build
```

4. Set the output directory to:

```text
dist
```

5. Add the required Supabase environment variables in Vercel.
6. Configure the appropriate authentication redirect URLs in Supabase.
7. Deploy the application.

---

## 🔒 Security Considerations

PaisaPath uses Supabase authentication and user-specific database queries.

Important considerations:

- Authentication is handled through Supabase Auth.
- Financial records should be protected using Row Level Security.
- Client-side filtering alone is not sufficient for data security.
- Never commit private credentials or service-role keys.
- Users should avoid entering sensitive banking or payment-card information.
- The application relies on the accuracy of user-entered financial records.

---

## 🔮 Future Scope

PaisaPath can be extended with additional features in future versions.

Potential improvements include:

- More advanced financial analytics.
- Customisable financial reports.
- Improved savings recommendations.
- Additional budgeting tools.
- Exportable transaction reports.
- Enhanced mobile experience.
- More detailed financial planning tools.

These are potential future enhancements and are not claims about currently implemented functionality.

---


## 👥 Team CLAUDE'S PLAN

PaisaPath was developed by Team **CLAUDE'S PLAN**.

| Team Member | Role | GitHub |
|---|---|---|
| Garvit | Development and collaboration | [@GarvitxBatra](https://github.com/GarvitxBatra) |
| Jayesh | Development and collaboration | [@Jayesh-Gi](https://github.com/Jayesh-Gi) |
| Chirag | Development and collaboration | — |
| Nikhil | Team Lead and development | [@nrx86](https://github.com/nrx86) |

We worked together to transform an idea into a functional web application through planning, implementation, testing and presentation.

## 🏆 Event

**INNOVATHON 2026**

Organised by **Kalvium at SGT University**.

**Event Dates:** 2–4 December 2026

The project was developed as part of our hackathon journey, where we explored how technology can address practical student challenges.

---

## ❤️ Acknowledgement

We would like to express our gratitude to our mentors, organisers and everyone who supported us throughout the development journey.

Special thanks to everyone who helped us learn, collaborate and turn our idea into a working product.

---

<p align="center">
  <strong>💸 PaisaPath</strong>
  <br>
  Track Better. Budget Smarter. Save with Purpose.
  <br><br>
  Built with dedication by Team CLAUDE'S PLAN.
</p>
