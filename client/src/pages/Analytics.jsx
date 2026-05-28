import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchTradeHistory, fetchPortfolio, fetchBalance } from '../redux/tradeSlice';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from 'recharts';
import { ArrowLeft } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';

const Analytics = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { tradeHistory, portfolio, balance } = useSelector((state) => state.trade);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchTradeHistory());
    dispatch(fetchPortfolio());
    dispatch(fetchBalance());
  }, [dispatch]);

  // ─────────────────────────────────────
  // STATS CALCULATIONS
  // ─────────────────────────────────────
  const totalTrades    = tradeHistory.length;
  const buyTrades      = tradeHistory.filter((t) => t.tradeType === 'BUY').length;
  const sellTrades     = tradeHistory.filter((t) => t.tradeType === 'SELL').length;
  const closedTrades   = tradeHistory.filter((t) => t.status === 'CLOSED');
  const winningTrades  = closedTrades.filter((t) => t.profitLoss > 0).length;
  const losingTrades   = closedTrades.filter((t) => t.profitLoss < 0).length;
  const totalPnL       = closedTrades.reduce((sum, t) => sum + (t.profitLoss || 0), 0);
  const winRate        = closedTrades.length > 0
    ? ((winningTrades / closedTrades.length) * 100).toFixed(1)
    : '0.0';
  const avgPnL         = closedTrades.length > 0
    ? (totalPnL / closedTrades.length).toFixed(2)
    : '0.00';
  const emotionScore   = user?.emotionScore || 100;

  // ─────────────────────────────────────
  // CHART DATA
  // ─────────────────────────────────────

  // 1. P&L over time (line chart)
  const reversedClosedTrades = closedTrades.slice().reverse();
  const pnlChartData = reversedClosedTrades.map((trade, index) => ({
    name:       `Trade ${index + 1}`,
    pnl:        parseFloat(trade.profitLoss?.toFixed(2) || 0),
    cumulative: parseFloat(
      reversedClosedTrades
        .slice(0, index + 1)
        .reduce((sum, t) => sum + (t.profitLoss || 0), 0)
        .toFixed(2)
    )
  }));

  // 2. Trade type distribution (pie chart)
  const tradeTypePieData = [
    { name: 'Buy Orders',  value: buyTrades,  color: '#3B82F6' },
    { name: 'Sell Orders', value: sellTrades, color: '#EF4444' },
  ].filter((d) => d.value > 0);

  // 3. Win vs Loss (pie chart)
  const winLossPieData = [
    { name: 'Winning', value: winningTrades, color: '#10B981' },
    { name: 'Losing',  value: losingTrades,  color: '#EF4444' },
  ].filter((d) => d.value > 0);

  // 4. Portfolio distribution (pie chart)
  const portfolioPieData = portfolio.map((h, i) => {
    const invested = h.totalInvested !== undefined && h.totalInvested !== null
      ? h.totalInvested
      : h.quantity * h.avgBuyPrice;
    return {
      name:  h.coinSymbol,
      value: parseFloat((invested || 0).toFixed(2)),
      color: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6'][i % 7]
    };
  });

  // 5. Monthly trade volume (bar chart)
  const monthlyData = tradeHistory.reduce((acc, trade) => {
    const month = new Date(trade.timestamp).toLocaleString('en-US', {
      month: 'short', year: '2-digit'
    });
    if (!acc[month]) acc[month] = { month, buys: 0, sells: 0 };
    if (trade.tradeType === 'BUY')  acc[month].buys++;
    if (trade.tradeType === 'SELL') acc[month].sells++;
    return acc;
  }, {});
  const monthlyChartData = Object.values(monthlyData).slice(0, 6).reverse();

  // ─────────────────────────────────────
  // EMOTION SCORE COLOR
  // ─────────────────────────────────────
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    if (score >= 40) return 'text-orange-400';
    return 'text-red-400';
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Disciplined Trader';
    if (score >= 60) return 'Moderate Risk';
    if (score >= 40) return 'High Risk';
    return 'Critical — Stop Trading';
  };

  const getScoreBg = (score) => {
    if (score >= 80) return 'border-green-500/30 bg-green-500/10';
    if (score >= 60) return 'border-yellow-500/30 bg-yellow-500/10';
    if (score >= 40) return 'border-orange-500/30 bg-orange-500/10';
    return 'border-red-500/30 bg-red-500/10';
  };

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#161b22] border border-[#30363d] rounded-lg px-3 py-2 text-xs text-white">
          <p className="text-slate-400 mb-1">{label}</p>
          {payload.map((p, i) => (
            <p key={i} style={{ color: p.color }}>
              {p.name}: {typeof p.value === 'number'
                ? p.name.toLowerCase().includes('pnl') || p.name.toLowerCase().includes('cumulative') || p.name.toLowerCase().includes('$')
                  ? `$${p.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                  : p.value
                : p.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <DashboardLayout title="Analytics">
      <div className="space-y-8">

        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Analytics</h1>
            <p className="text-slate-400 text-sm mt-1">
              Your trading performance and psychology overview
            </p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-blue-400 bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] hover:border-blue-500/50 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] px-3.5 py-2.5 rounded-xl transition-all duration-200 cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">Back to Home</span>
          </button>
        </div>

        {/* STATS CARDS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

          <div className="bg-[#161b22] rounded-xl border border-[#30363d] p-4">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Total Trades</p>
            <p className="text-white text-2xl font-bold">{totalTrades}</p>
          </div>

          <div className="bg-[#161b22] rounded-xl border border-[#30363d] p-4">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Win Rate</p>
            <p className="text-green-400 text-2xl font-bold">{winRate}%</p>
          </div>

          <div className="bg-[#161b22] rounded-xl border border-[#30363d] p-4">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Total P&L</p>
            <p className={`text-2xl font-bold ${totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {totalPnL >= 0 ? '+' : ''}${totalPnL.toFixed(2)}
            </p>
          </div>

          <div className="bg-[#161b22] rounded-xl border border-[#30363d] p-4">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Avg P&L / Trade</p>
            <p className={`text-2xl font-bold ${parseFloat(avgPnL) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {parseFloat(avgPnL) >= 0 ? '+' : ''}${avgPnL}
            </p>
          </div>

        </div>

        {/* EMOTION SCORE CARD */}
        <div className={`rounded-xl border p-6 ${getScoreBg(emotionScore)}`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1">
              <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">
                Psychology Score
              </p>
              <div className="flex items-baseline gap-2">
                <span className={`text-5xl font-black ${getScoreColor(emotionScore)}`}>
                  {emotionScore}
                </span>
                <span className="text-slate-500 text-sm">/ 100</span>
              </div>
              <p className={`text-sm font-medium mt-1 ${getScoreColor(emotionScore)}`}>
                {getScoreLabel(emotionScore)}
              </p>
            </div>

            {/* Score bar */}
            <div className="w-full md:flex-1 md:max-w-md">
              <div className="flex justify-between text-xs text-slate-400 mb-2">
                <span>Critical</span>
                <span>Disciplined</span>
              </div>
              <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    emotionScore >= 80 ? 'bg-green-500' :
                    emotionScore >= 60 ? 'bg-yellow-500' :
                    emotionScore >= 40 ? 'bg-orange-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${emotionScore}%` }}
                />
              </div>
              <div className="grid grid-cols-4 mt-2 text-xs text-slate-500 text-center">
                <span>0-40</span>
                <span>40-60</span>
                <span>60-80</span>
                <span>80-100</span>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 w-full md:w-auto">
              <div className="bg-[#0d1117] rounded-lg p-3 text-center border border-[#30363d]">
                <p className="text-green-400 text-lg font-bold">{winningTrades}</p>
                <p className="text-slate-400 text-xs">Wins</p>
              </div>
              <div className="bg-[#0d1117] rounded-lg p-3 text-center border border-[#30363d]">
                <p className="text-red-400 text-lg font-bold">{losingTrades}</p>
                <p className="text-slate-400 text-xs">Losses</p>
              </div>
            </div>
          </div>
        </div>

        {/* CHARTS ROW 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* P&L Over Time */}
          <div className="bg-[#161b22] rounded-xl border border-[#30363d] p-5">
            <h3 className="text-white font-semibold mb-4">Cumulative P&L Over Time</h3>
            {pnlChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={pnlChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="cumulative"
                    name="Cumulative $"
                    stroke="#3B82F6"
                    strokeWidth={2}
                    dot={{ fill: '#3B82F6', r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="pnl"
                    name="Trade P&L $"
                    stroke="#10B981"
                    strokeWidth={2}
                    dot={{ fill: '#10B981', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
                No closed trades yet
              </div>
            )}
          </div>

          {/* Monthly Trade Volume */}
          <div className="bg-[#161b22] rounded-xl border border-[#30363d] p-5">
            <h3 className="text-white font-semibold mb-4">Monthly Trade Volume</h3>
            {monthlyChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={monthlyChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
                  <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar dataKey="buys"  name="Buys"  fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="sells" name="Sells" fill="#EF4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
                No trades yet
              </div>
            )}
          </div>

        </div>

        {/* CHARTS ROW 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Win vs Loss pie */}
          <div className="bg-[#161b22] rounded-xl border border-[#30363d] p-5">
            <h3 className="text-white font-semibold mb-4">Win vs Loss</h3>
            {winLossPieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={winLossPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {winLossPieData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-slate-500 text-sm">
                No closed trades yet
              </div>
            )}
          </div>

          {/* Order Types pie */}
          <div className="bg-[#161b22] rounded-xl border border-[#30363d] p-5">
            <h3 className="text-white font-semibold mb-4">Order Types</h3>
            {tradeTypePieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={tradeTypePieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {tradeTypePieData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-slate-500 text-sm">
                No trades yet
              </div>
            )}
          </div>

          {/* Portfolio Allocation pie */}
          <div className="bg-[#161b22] rounded-xl border border-[#30363d] p-5">
            <h3 className="text-white font-semibold mb-4">Portfolio Allocation</h3>
            {portfolioPieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={portfolioPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {portfolioPieData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-slate-500 text-sm">
                Portfolio empty
              </div>
            )}
          </div>

        </div>

      </div>
    </DashboardLayout>
  );
};

export default Analytics;