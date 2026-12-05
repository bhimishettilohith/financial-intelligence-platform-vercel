# Financial Intelligence Platform

An end-to-end financial analytics and intelligence platform designed to analyze company fundamentals, evaluate financial performance, compare industry peers, screen stocks, and generate data-driven insights.

The platform combines a modern **React frontend** with a **FastAPI backend** and a SQLite financial database, providing an interactive interface for exploring financial data across companies and industry sectors.

## 🚀 Live Deployment

- **Frontend:** Deployed on Vercel
- **Backend API:** https://financial-intelligence-platform-ver-seven.vercel.app
- **API Documentation:** [FastAPI Swagger UI](https://financial-intelligence-platform-ver-seven.vercel.app/docs)
- **Backend Health:** [Health Check](https://financial-intelligence-platform-ver-seven.vercel.app/api/v1/health)

## ✨ Features

### 1. Financial Overview
- Interactive financial dashboard.
- Company and financial database statistics.
- Sector-wise company distribution.
- Database health monitoring.

### 2. Company Directory
- Explore the available company database.
- Search companies by name or ticker.
- View sector and sub-sector classifications.
- Review available ROE, ROCE and market-cap information.

### 3. Stock Screener
- Screen companies using financial indicators.
- Filter by sector and market capitalization.
- Sort companies by quality score and growth metrics.
- Analyze profitability, debt and growth indicators.

### 4. Sector Analysis
- Explore industry-wise company distribution.
- Compare sector-level financial indicators.
- Analyze median ROE, debt-to-equity and P/E where available.

### 5. Peer Comparison
- Compare companies within predefined industry peer groups.
- Analyze company performance against peer averages.
- Compare against designated benchmark companies.
- Visualize financial metrics through interactive charts.

### 6. Valuation
- Check company-specific valuation data availability.
- Valuation API integration for market-cap history.
- Historical P/E, P/B, EV/EBITDA and dividend-yield data are not currently available in the dataset.

### 7. Portfolio Analytics
- Analyze financial KPI percentile distributions.
- Explore P10 to P90 statistics.
- Compare ROE, ROCE, debt-to-equity, free cash flow and growth indicators.

### 8. Reports & Documents
- Retrieve company annual-report records.
- Browse reports by financial year.
- Open available annual-report URLs.

## 🛠️ Technology Stack

**Frontend**
- React.js
- Vite
- JavaScript
- Axios
- Recharts
- Lucide React
- CSS

**Backend**
- Python
- FastAPI
- SQLite
- Pandas
- NumPy
- Scikit-learn

**Deployment**
- Vercel (Frontend)
- Vercel (Backend API)
- GitHub (Version Control)

## 🏗️ System Architecture

```text
                 USER
                   |
                   v
          REACT + VITE FRONTEND
                (Vercel)
                   |
                   | REST API Requests
                   v
             FASTAPI BACKEND
                (Vercel)
                   |
                   v
             SQLITE DATABASE
                   |
                   v
          FINANCIAL DATA & ANALYTICS
```

## 📂 Project Structure

```text
financial-intelligence-platform/
│
├── config/
│   └── screener_config.yaml
│
├── data/
│   ├── raw/
│   ├── supporting/
│   └── nifty100.db
│
├── db/
│   ├── loader.py
│   └── schema.sql
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── src/
│   ├── analytics/
│   ├── api/
│   │   ├── routers/
│   │   └── services/
│   ├── etl/
│   ├── nlp/
│   ├── reports/
│   └── screener/
│
├── tests/
├── notebooks/
├── reports/
├── main.py
├── requirements.txt
├── vercel.json
└── README.md
```

## ⚙️ Local Setup and Installation

### Prerequisites

- Python 3.11+
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/bhimishettilohith/financial-intelligence-platform-vercel.git

cd financial-intelligence-platform-vercel
```

### 2. Backend Setup

Create and activate a virtual environment:

```bash
python -m venv venv
```

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install Python dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI backend:

```bash
uvicorn src.api.main:app --reload
```

Backend local URL:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=https://financial-intelligence-platform-ver-seven.vercel.app
```

For local backend development, use:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend local URL:

```text
http://localhost:5173
```

## 🔗 API Endpoints

| Endpoint | Description |
|---|---|
| `/api/v1/health` | Backend and database health |
| `/api/v1/companies` | Company directory |
| `/api/v1/sectors` | Sector statistics |
| `/api/v1/screener` | Stock screening data |
| `/api/v1/peers/{group_name}` | Peer group information |
| `/api/v1/peers/company/{ticker}/compare` | Company peer comparison |
| `/api/v1/market-cap/{ticker}` | Market-cap data availability |
| `/api/v1/portfolio/stats` | Financial KPI percentile statistics |
| `/api/v1/companies/{ticker}/documents` | Company annual reports |

## 📊 Data and Analytics

The platform works with financial datasets covering:

- Company information
- Profit and Loss statements
- Balance Sheets
- Cash Flow statements
- Financial ratios
- Peer groups and peer percentiles
- Stock prices
- Annual reports
- Company analysis and pros and cons

The analytics modules support financial performance evaluation, growth analysis, quality screening, peer benchmarking and sector-level comparisons.

## 🌐 Deployment

The application is deployed using Vercel.

**Frontend Deployment**
- Framework: Vite
- Root Directory: `frontend`
- Build Command: `npm run build`
- Output Directory: `dist`

**Backend Deployment**
- Framework: FastAPI
- Deployment Platform: Vercel
- API Base URL: https://financial-intelligence-platform-ver-seven.vercel.app

Frontend environment variable:

```env
VITE_API_URL=https://financial-intelligence-platform-ver-seven.vercel.app
```

## 🔮 Future Enhancements

- Integration of historical valuation multiples.
- Advanced company valuation models.
- Interactive portfolio construction and tracking.
- Additional financial visualizations.
- Enhanced financial forecasting.
- Automated financial report generation.
- Expanded company and market data coverage.

## 👨‍💻 Author

**Bhmishetti Lohith**

GitHub: [@bhimishettilohith](https://github.com/bhimishettilohith)

Project Repository: [Financial Intelligence Platform](https://github.com/bhimishettilohith/financial-intelligence-platform-vercel)

---

*Financial Intelligence Platform — Turning financial data into meaningful insights.*
