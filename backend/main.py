from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Any, List
import yfinance as yf
import pandas as pd
import sys
import os

# Add parent directory to path to import strategies
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
try:
    from strategies.mean_reversion import MeanReversionStrategy
except ImportError:
    MeanReversionStrategy = None

app = FastAPI(title="AlphaLab AI Quant Research API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class StrategyPrompt(BaseModel):
    prompt: str

class BacktestRequest(BaseModel):
    strategy_code: str
    ticker: str
    start_date: str
    end_date: str

@app.post("/api/generate")
async def generate_strategy(prompt: StrategyPrompt) -> Dict[str, Any]:
    """
    Takes a natural language prompt and returns generated Python strategy logic.
    For demonstration purposes, returns a mocked LLM response.
    """
    return {
        "logic": "def strategy(df):\n    # Generated logic based on prompt\n    return df",
        "explanation": "This strategy implements mean reversion using RSI and Moving Averages.",
        "parameters": {
            "rsi_period": 14,
            "sma_period": 200
        }
    }

@app.post("/api/backtest")
async def backtest_strategy(req: BacktestRequest) -> Dict[str, Any]:
    """
    Executes a vectorized backtest on historical data based on the provided logic.
    """
    if MeanReversionStrategy is None:
        raise HTTPException(status_code=500, detail="MeanReversionStrategy not found")
        
    try:
        # Fetch historical data
        ticker = yf.Ticker(req.ticker)
        df = ticker.history(start=req.start_date, end=req.end_date)
        
        if df.empty:
            raise HTTPException(status_code=400, detail="No data found for given ticker and dates")
            
        # Run backtest
        strategy = MeanReversionStrategy()
        results = strategy.backtest(df)
        
        return {
            "metrics": {
                "CAGR": results["CAGR"],
                "Sharpe Ratio": results["Sharpe Ratio"],
                "Sortino Ratio": results["Sortino Ratio"],
                "Max Drawdown": results["Max Drawdown"],
                "Win Rate": results["Win Rate"]
            },
            "equity_curve": results["Equity_Curve"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/market-data")
async def get_market_data(ticker: str, start: str = "2020-01-01", end: str = "2024-01-01") -> Dict[str, Any]:
    """
    Fetches historical market data for UI visualization.
    """
    try:
        t = yf.Ticker(ticker)
        df = t.history(start=start, end=end)
        
        if df.empty:
            raise HTTPException(status_code=400, detail="No data found")
            
        # Format for Plotly UI charting
        dates = df.index.strftime("%Y-%m-%d").tolist()
        return {
            "ticker": ticker,
            "dates": dates,
            "open": df['Open'].tolist(),
            "high": df['High'].tolist(),
            "low": df['Low'].tolist(),
            "close": df['Close'].tolist(),
            "volume": df['Volume'].tolist()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
