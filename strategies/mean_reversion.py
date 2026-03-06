import pandas as pd
import numpy as np

class MeanReversionStrategy:
    """
    Mean Reversion Strategy using RSI and Moving Averages.
    
    Rules:
    - Buy when RSI < 30 (Oversold) and Price > 200 SMA (Long-term uptrend)
    - Sell/Short when RSI > 70 (Overbought) or Price < 200 SMA
    """
    
    def __init__(self, rsi_period=14, rsi_lower=30, rsi_upper=70, sma_period=200):
        self.rsi_period = rsi_period
        self.rsi_lower = rsi_lower
        self.rsi_upper = rsi_upper
        self.sma_period = sma_period

    def calculate_rsi(self, data: pd.Series) -> pd.Series:
        delta = data.diff()
        gain = (delta.where(delta > 0, 0)).rolling(window=self.rsi_period).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=self.rsi_period).mean()
        rs = gain / loss
        return 100 - (100 / (1 + rs))

    def generate_signals(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Generates trading signals and positions based on technical indicators.
        Returns the dataframe with 'Signal' and 'Position' columns.
        """
        df = df.copy()
        
        # Calculate Indicators
        df['SMA'] = df['Close'].rolling(window=self.sma_period).mean()
        df['RSI'] = self.calculate_rsi(df['Close'])
        
        # Generate Signals (1 = Buy, -1 = Sell/Short)
        df['Signal'] = 0
        
        # Buy Condition
        buy_condition = (df['RSI'] < self.rsi_lower) & (df['Close'] > df['SMA'])
        df.loc[buy_condition, 'Signal'] = 1
        
        # Sell Condition
        sell_condition = (df['RSI'] > self.rsi_upper) | (df['Close'] < df['SMA'])
        df.loc[sell_condition, 'Signal'] = -1
        
        # Forward fill signals to maintain positions between signals
        df['Position'] = df['Signal'].replace(0, np.nan).ffill().fillna(0)
        
        return df

    def backtest(self, df: pd.DataFrame) -> dict:
        """
        Executes a vectorized backtest on the given DataFrame.
        DataFrame must contain 'Open', 'High', 'Low', 'Close' columns.
        """
        df = self.generate_signals(df)
        
        # Calculate daily market returns
        df['Returns'] = df['Close'].pct_change()
        
        # Calculate strategy returns (shift position by 1 day to avoid lookahead bias)
        df['Strategy_Returns'] = df['Position'].shift(1) * df['Returns']
        
        # Calculate cumulative equity curve
        df['Equity'] = (1 + df['Strategy_Returns']).cumprod()
        
        # Calculate Drawdown
        rolling_max = df['Equity'].cummax()
        drawdown = df['Equity'] / rolling_max - 1
        max_drawdown = drawdown.min()
        
        # Extract basic metrics
        total_return = (df['Equity'].iloc[-1] - 1) if not pd.isna(df['Equity'].iloc[-1]) else 0
        trading_days = len(df)
        annualized_return = (1 + total_return) ** (252 / trading_days) - 1 if trading_days > 0 else 0
        
        daily_volatility = df['Strategy_Returns'].std()
        sharpe_ratio = (annualized_return / (daily_volatility * np.sqrt(252))) if daily_volatility > 0 else 0
        
        # Sortino Ratio
        downside_returns = df.loc[df['Strategy_Returns'] < 0, 'Strategy_Returns']
        downside_volatility = downside_returns.std()
        sortino_ratio = (annualized_return / (downside_volatility * np.sqrt(252))) if downside_volatility > 0 else 0
        
        # Win Rate
        winning_days = len(df[df['Strategy_Returns'] > 0])
        trading_days_active = len(df[df['Strategy_Returns'] != 0])
        win_rate = winning_days / trading_days_active if trading_days_active > 0 else 0

        # Compile final results
        return {
            'CAGR': round(annualized_return, 4),
            'Sharpe Ratio': round(sharpe_ratio, 2),
            'Sortino Ratio': round(sortino_ratio, 2),
            'Max Drawdown': round(max_drawdown, 4),
            'Win Rate': round(win_rate, 4),
            'Total Return': round(total_return, 4),
            'Equity_Curve': df['Equity'].fillna(1).tolist()
        }

if __name__ == "__main__":
    # Example usage:
    # df = pd.read_csv('historical_data.csv')
    # strategy = MeanReversionStrategy()
    # results = strategy.backtest(df)
    # print(results)
    pass
