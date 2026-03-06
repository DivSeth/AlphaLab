"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Sparkles, TrendingUp, TrendingDown, Target, ShieldAlert, Cpu, BarChart2 } from "lucide-react";
import dynamic from "next/dynamic";

// Dynamically import Plotly to avoid SSR issues
const Plot = dynamic(() => import("react-plotly.js"), { ssr: false, loading: () => <div className="h-full w-full flex items-center justify-center text-gray-500 animate-pulse bg-[#18181b]/50 rounded-lg border border-[#27272a]">Loading Chart Engine...</div> });

export default function Dashboard() {
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedLogic, setGeneratedLogic] = useState<any>(null);

  const [isBacktesting, setIsBacktesting] = useState(false);
  const [backtestResults, setBacktestResults] = useState<any>(null);

  const handleGenerate = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    // Simulate API call to FastAPI backend
    setTimeout(() => {
      setGeneratedLogic({
        logic: `def strategy(df):
    df['SMA_200'] = df['Close'].rolling(window=200).mean()
    df['RSI'] = compute_rsi(df['Close'], 14)
    # Buy when RSI < 30 and Price > SMA 200
    df.loc[(df['RSI'] < 30) & (df['Close'] > df['SMA_200']), 'Signal'] = 1
    # Sell when RSI > 70
    df.loc[(df['RSI'] > 70), 'Signal'] = -1
    return df`,
        explanation: "Mean Reversion Strategy targeting oversold conditions in a long-term uptrend.",
        parameters: { rsi_lower: 30, rsi_upper: 70, sma_period: 200 }
      });
      setIsGenerating(false);
    }, 1500);
  };

  const handleBacktest = async () => {
    setIsBacktesting(true);
    // Simulate Backtest execution
    setTimeout(() => {
      // Mock metrics and equity curve
      const dates = Array.from({ length: 100 }, (_, i) => `2023-${Math.floor(i / 30) + 1}-${(i % 28) + 1}`);
      let eq = 10000;
      const equity_curve = Array.from({ length: 100 }, () => {
        eq = eq * (1 + (Math.random() * 0.04 - 0.018)); // Slight positive drift
        return eq;
      });

      setBacktestResults({
        metrics: {
          CAGR: "15.4%",
          "Sharpe Ratio": "1.42",
          "Max Drawdown": "-12.8%",
          "Win Rate": "62.5%"
        },
        equity_curve,
        dates
      });
      setIsBacktesting(false);
    }, 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full pb-10">

      {/* Left Column: AI Generator & Code */}
      <div className="lg:col-span-4 flex flex-col gap-6">

        {/* Strategy Prompt Box */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-[#18181b] border border-[#27272a] rounded-2xl p-6 shadow-xl relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-500 to-purple-500"></div>
          <h2 className="text-xl font-space font-bold mb-4 flex items-center gap-2 text-white">
            <Sparkles className="text-brand-400 h-5 w-5" />
            AI Strategy Generator
          </h2>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. Generate a mean reversion strategy using RSI and a 200-day moving average..."
            className="w-full bg-[#09090b] border border-[#27272a] rounded-xl p-4 text-sm text-gray-300 focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/50 transition-all resize-none h-32"
          />
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt}
            className="mt-4 w-full bg-brand-600 hover:bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-[0_4px_14px_0_rgba(99,102,241,0.39)] hover:shadow-[0_6px_20px_rgba(99,102,241,0.23)]"
          >
            {isGenerating ? <Cpu className="animate-spin h-5 w-5" /> : "Generate Logic"}
          </button>
        </motion.div>

        {/* Generated Logic Card */}
        <AnimatePresence>
          {generatedLogic && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="bg-[#18181b] border border-[#27272a] rounded-2xl p-6 flex-1 flex flex-col"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-space font-semibold text-gray-200">Generated Python</h3>
                <span className="text-xs font-mono bg-brand-500/10 text-brand-400 px-2 py-1 rounded-md border border-brand-500/20">v1.0.0</span>
              </div>
              <p className="text-sm text-gray-400 mb-4">{generatedLogic.explanation}</p>

              <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-4 flex-1 overflow-auto font-mono text-xs text-gray-300 leading-relaxed shadow-inner">
                <pre><code>{generatedLogic.logic}</code></pre>
              </div>

              <button
                onClick={handleBacktest}
                disabled={isBacktesting}
                className="mt-4 w-full bg-white text-black hover:bg-gray-200 font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {isBacktesting ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div> : <><Play className="h-4 w-4 fill-black" /> Run Backtest</>}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right Column: Analytics & Charts */}
      <div className="lg:col-span-8 flex flex-col gap-6">

        {/* Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard title="CAGR" value={backtestResults?.metrics.CAGR || "--"} icon={<TrendingUp className="text-green-400" />} isLoading={isBacktesting} />
          <MetricCard title="Sharpe Ratio" value={backtestResults?.metrics["Sharpe Ratio"] || "--"} icon={<Target className="text-brand-400" />} isLoading={isBacktesting} />
          <MetricCard title="Win Rate" value={backtestResults?.metrics["Win Rate"] || "--"} icon={<Sparkles className="text-yellow-400" />} isLoading={isBacktesting} />
          <MetricCard title="Max Drawdown" value={backtestResults?.metrics["Max Drawdown"] || "--"} icon={<ShieldAlert className="text-red-400" />} isLoading={isBacktesting} />
        </div>

        {/* Main Chart Area */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
          className="bg-[#18181b] border border-[#27272a] rounded-2xl p-6 flex-1 min-h-[500px] flex flex-col relative overflow-hidden"
        >
          <h3 className="font-space font-semibold text-gray-200 mb-6 flex items-center gap-2 z-10">
            <TrendingUp className="h-5 w-5 text-gray-400" />
            Strategy Equity Curve
          </h3>

          <div className="flex-1 w-full bg-[#09090b] rounded-xl border border-[#27272a] overflow-hidden relative">
            {isBacktesting ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#09090b]/80 backdrop-blur-sm z-20">
                <div className="w-16 h-16 border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin mb-4"></div>
                <p className="text-brand-400 font-mono animate-pulse">Running Monte Carlo simulation...</p>
              </div>
            ) : backtestResults ? (
              <Plot
                data={[
                  {
                    x: backtestResults.dates,
                    y: backtestResults.equity_curve,
                    type: 'scatter',
                    mode: 'lines',
                    line: { color: '#6366f1', width: 3, shape: 'spline' },
                    fill: 'tozeroy',
                    fillcolor: 'rgba(99, 102, 241, 0.1)'
                  }
                ]}
                layout={{
                  autosize: true,
                  margin: { t: 10, r: 10, b: 40, l: 50 },
                  paper_bgcolor: 'transparent',
                  plot_bgcolor: 'transparent',
                  xaxis: {
                    gridcolor: '#27272a',
                    zerolinecolor: '#27272a',
                    tickfont: { color: '#a1a1aa' }
                  },
                  yaxis: {
                    gridcolor: '#27272a',
                    zerolinecolor: '#27272a',
                    tickfont: { color: '#a1a1aa' },
                    tickprefix: '$'
                  },
                  showlegend: false,
                  hovermode: 'x unified'
                }}
                useResizeHandler={true}
                style={{ width: '100%', height: '100%' }}
                config={{ displayModeBar: false }}
              />
            ) : (
              <div className="h-full w-full flex flex-col items-center justify-center text-gray-500">
                <BarChart2 className="h-12 w-12 mb-3 opacity-20" />
                <p>Generate and run a strategy to view results</p>
              </div>
            )}
          </div>
        </motion.div>

      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, isLoading }: { title: string, value: string, icon: React.ReactNode, isLoading: boolean }) {
  return (
    <div className="bg-[#18181b] border border-[#27272a] rounded-2xl p-5 flex flex-col justify-between overflow-hidden relative group">
      <div className="absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">
        {icon}
      </div>
      <p className="text-sm text-gray-500 font-medium mb-2">{title}</p>
      {isLoading ? (
        <div className="h-8 w-24 rounded-md animate-shimmer"></div>
      ) : (
        <p className={`text-2xl font-space font-bold ${value !== "--" ? "text-white" : "text-gray-600"}`}>
          {value}
        </p>
      )}
    </div>
  );
}
