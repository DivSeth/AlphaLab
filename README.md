# ALPHALAB — AI Quant Research Workbench

AlphaLab is a production-grade quant research terminal that allows users to generate, backtest, and analyze algorithmic trading strategies using AI and historical market data.

![Architecture Diagram](https://via.placeholder.com/800x400?text=AlphaLab+Architecture+Diagram)

## 📌 System Architecture

AlphaLab is built using a modern decoupled full-stack architecture:

- **Frontend**: Next.js (TypeScript), TailwindCSS, Plotly.js (charts), Framer Motion (animations)
- **Backend**: FastAPI (Python), Pandas/NumPy (vectorized backtesting)
- **AI Layer**: LLM Integration for natural language strategy generation and parameter tuning
- **Data Source**: yfinance / Alpaca API for historical stock data

```mermaid
graph TD;
    User-->Frontend[Next.js + Tailwind + Plotly];
    Frontend-->|REST/JSON|Backend[FastAPI + Pandas];
    Backend-->|Prompts|LLM[AI Model / Strategy Gen];
    Backend-->|Market Data|Data[yfinance / Market API];
```

## 🛠 Repository Structure

```
alphalab/
│── backend/                 # FastAPI application
│   ├── api/                 # API Routes & Endpoints
│   ├── core/                # Backtesting engine & logic
│   ├── models/              # Pydantic schemas
│   └── main.py              # Entrypoint
│── frontend/                # Next.js web application
│   ├── app/                 # Pages and routing
│   ├── components/          # Reusable UI components & Plotly charts
│   └── lib/                 # API clients and utilities
│── data/                    # Historical data caches (CSV/Parquet)
│── strategies/              # Example quantitative strategies
│── notebooks/               # Jupyter notebooks for exploratory research
└── README.md
```

## 🚀 Backend API Endpoints

The backend is powered by FastAPI and provides the following core endpoints:

### **Strategy Generation**
- `POST /api/generate` -> Accepts a natural language prompt and returns generated Python strategy logic and suggested parameters.
- `POST /api/explain` -> Takes raw Python trading logic and returns a human-readable explanation.

### **Backtesting & Data**
- `POST /api/backtest` -> Executes a vectorized backtest on historical data based on strategy logic. Returns equity curve, Sharpe, Sortino, CAGR, Drawdown, and Win Rate.
- `GET /api/market-data?ticker={sym}` -> Fetches historical market data for visualization and backtesting.
- `POST /api/compare` -> Accepts multiple strategy configurations and returns side-by-side performance metrics and combined equity curves.

## 🖥 Frontend UI Structure

The UI is a dark-themed, fintech-inspired dashboard.

1. **AI Strategy Generator Panel**: A chat-like interface to enter prompts (e.g., "Generate a mean reversion strategy using RSI and moving averages"). Displays generated code and explanations.
2. **Chart View (Plotly)**: Interactive financial charting showing candlestick prices, overlays (SMA/EMA), underlying indicators (RSI/MACD), and trade entry/exit signals.
3. **Performance Metrics Dashboard**: Cards displaying summary statistics (Sharpe Ratio, Win Rate, CAGR, Max Drawdown).
4. **Strategy Comparison Table**: A sortable, side-by-side view comparing multiple generated strategies.

## 📈 Example Strategy Implementation

An example Mean Reversion strategy is provided in `strategies/mean_reversion.py`. This uses vectorized operations in pandas for lightning-fast backtesting.

See `./strategies/mean_reversion.py` for full implementation details.

## ⚙️ Setup Instructions

### Backend (Local)
```bash 
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend (Local)
```bash
cd frontend
npm install
npm run dev
```

## 💡 How to Use

Once both the frontend and backend servers are running, follow these steps to use the workbench:

1. **Open the App**: Navigate to [http://localhost:3000](http://localhost:3000) in your web browser.
2. **Define a Strategy**: In the left panel, enter a natural language prompt describing the trading strategy you want to explore (e.g., *"Generate a mean reversion strategy using RSI and a 200-day moving average"*).
3. **Generate Logic**: Click the **"Generate Logic"** button. The AI will output Python code representing the strategy rules along with an explanation.
4. **Run Backtest**: Click the **"Run Backtest"** button to execute the generated strategy against historical market data.
5. **Analyze Results**: Review the generated equity curve in the main chart and evaluate the strategy's performance metrics (CAGR, Sharpe Ratio, Win Rate, and Max Drawdown) in the top cards.

## 🌍 Deployment Instructions

### Pushing to a GitHub Repository

To upload your project to GitHub and track changes, run the following commands in the root of your project directory (`alphalab/`):

```bash
# Initialize a local Git repository (if not already done)
git init

# Add all project files to staging
git add .

# Commit the files
git commit -m "Initial commit for AlphaLab"

# Connect to your new GitHub repository
# Go to github.com, create a new empty repository, and copy its URL.
# Replace <YOUR_REPO_URL> with the actual URL (e.g., https://github.com/username/alphalab.git)
git remote add origin <YOUR_REPO_URL>

# Rename the default branch to main and push your code
git branch -M main
git push -u origin main
```

*(Note: Make sure to add a `.gitignore` file at the root level to exclude `node_modules/`, `venv/`, and `.env` files before committing.)*

### Hosting the Application

The application is designed for modern serverless and containerized deployment.

**Frontend (Vercel)**
1. Connect your GitHub repository to Vercel.
2. Set the root directory to `frontend`.
3. Set the build command to `npm run build` and output to `.next`.
4. Add environment variables (e.g., `NEXT_PUBLIC_API_URL` pointing to the backend).
5. Deploy.

**Backend (Render / Railway)**
1. Connect your GitHub repository to Render/Railway.
2. Select Web Service and set the root directory to `backend`.
3. Set the Environment to Python 3.
4. Set the Start Command to `uvicorn main:app --host 0.0.0.0 --port $PORT`.
5. Deploy.
