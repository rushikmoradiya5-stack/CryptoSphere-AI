import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchPortfolio, fetchBalance, fetchTradeHistory } from '../redux/tradeSlice';
import { fetchTopCoins } from '../redux/cryptoSlice';
import DashboardLayout from '../components/DashboardLayout';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  BarChart2,
  Brain,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  RefreshCw
} from 'lucide-react';

const Dashboard = () => {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { user }  = useSelector((state) => state.auth);
  const { portfolio, balance, tradeHistory } = useSelector((state) => state.trade);
  const { topCoins } = useSelector((state) => state.crypto);

  useEffect(() => {
    dispatch(fetchPortfolio());
    dispatch(fetchBalance());
    dispatch(fetchTradeHistory());
    dispatch(fetchTopCoins());
  }, [dispatch]);

  // ── Calculations ──────────────────────────────
  const emotionScore   = user?.emotionScore || 100;
  const totalTrades    = tradeHistory.length;
  const closedTrades   = tradeHistory.filter((t) => t.status === 'CLOSED');
  const totalPnL       = closedTrades.reduce((sum, t) => sum + (t.profitLoss || 0), 0);
  const winningTrades  = closedTrades.filter((t) => t.profitLoss > 0).length;
  const winRate        = closedTrades.length > 0
    ? ((winningTrades / closedTrades.length) * 100).toFixed(1)
    : '0.0';

  // Top 5 coins from CoinGecko
  const topFiveCoins = topCoins.slice(0, 5);

  // Recent 5 trades
  const recentTrades = tradeHistory.slice(0, 5);

  // Emotion score styling
  const getScoreColor = (score) => {
    if (score >= 80) return { text: 'text-green-400', bg: 'bg-green-500', label: 'Disciplined', border: 'border-green-500/30' };
    if (score >= 60) return { text: 'text-yellow-400', bg: 'bg-yellow-500', label: 'Moderate', border: 'border-yellow-500/30' };
    if (score >= 40) return { text: 'text-orange-400', bg: 'bg-orange-500', label: 'High Risk', border: 'border-orange-500/30' };
    return { text: 'text-red-400', bg: 'bg-red-500', label: 'Critical', border: 'border-red-500/30' };
  };

  const scoreStyle = getScoreColor(emotionScore);

  const formatPrice = (price) => {
    if (!price) return '$0.00';
    if (price >= 1) return `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    return `$${price.toFixed(6)}`;
  };

  const formatBalance = (bal) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency', currency: 'USD',
      minimumFractionDigits: 2
    }).format(bal || 0);
  };

  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-6">

        {/* ── Welcome Banner ─────────────────────────── */}
        <div className="bg-gradient-to-r from-blue-600/20 via-blue-500/10 to-transparent border border-blue-500/20 rounded-2xl p-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white">
                Welcome back, {user?.name?.split(' ')[0] || 'Trader'} 👋
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                Here is your trading overview for today
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
              <span className="text-green-400 text-sm font-medium">Live Market</span>
            </div>
          </div>
        </div>

        {/* ── Summary Cards ──────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

          {/* Card 1 — Balance */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5 hover:border-blue-500/40 transition-all duration-300 group">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                <Wallet size={20} className="text-blue-400" />
              </div>
              <span className="text-xs text-slate-500 bg-[#0d1117] px-2 py-1 rounded-lg">
                USDT
              </span>
            </div>
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">
              Virtual Balance
            </p>
            <p className="text-white text-xl font-bold truncate">
              {formatBalance(balance)}
            </p>
            <p className="text-slate-500 text-xs mt-2">
              Available to trade
            </p>
          </div>

          {/* Card 2 — Portfolio */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5 hover:border-indigo-500/40 transition-all duration-300 group">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center group-hover:bg-indigo-500/20 transition-colors">
                <BarChart2 size={20} className="text-indigo-400" />
              </div>
              <span className="text-xs text-slate-500 bg-[#0d1117] px-2 py-1 rounded-lg">
                {portfolio.length} coins
              </span>
            </div>
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">
              Holdings
            </p>
            <p className="text-white text-xl font-bold">
              {portfolio.length} Assets
            </p>
            <p
              onClick={() => navigate('/portfolio')}
              className="text-blue-400 text-xs mt-2 cursor-pointer hover:text-blue-300 flex items-center gap-1"
            >
              View portfolio <ArrowUpRight size={12} />
            </p>
          </div>

          {/* Card 3 — Total P&L */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5 hover:border-emerald-500/40 transition-all duration-300 group">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                totalPnL >= 0
                  ? 'bg-green-500/10 border border-green-500/20 group-hover:bg-green-500/20'
                  : 'bg-red-500/10 border border-red-500/20 group-hover:bg-red-500/20'
              }`}>
                {totalPnL >= 0
                  ? <TrendingUp size={20} className="text-green-400" />
                  : <TrendingDown size={20} className="text-red-400" />
                }
              </div>
              <span className={`text-xs px-2 py-1 rounded-lg ${
                totalPnL >= 0
                  ? 'text-green-400 bg-green-500/10'
                  : 'text-red-400 bg-red-500/10'
              }`}>
                {winRate}% win
              </span>
            </div>
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">
              Total P&L
            </p>
            <p className={`text-xl font-bold ${totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {totalPnL >= 0 ? '+' : ''}{formatBalance(totalPnL)}
            </p>
            <p className="text-slate-500 text-xs mt-2">
              From {closedTrades.length} closed trades
            </p>
          </div>

          {/* Card 4 — Emotion Score */}
          <div className={`bg-[#161b22] border rounded-2xl p-5 transition-all duration-300 ${scoreStyle.border}`}>
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl bg-opacity-10 flex items-center justify-center ${scoreStyle.text}`}
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                <Brain size={20} />
              </div>
              <span className={`text-xs px-2 py-1 rounded-lg ${scoreStyle.text} bg-opacity-10`}
                style={{ background: 'rgba(255,255,255,0.05)' }}
              >
                {scoreStyle.label}
              </span>
            </div>
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">
              Emotion Score
            </p>
            <div className="flex items-baseline gap-1">
              <span className={`text-xl font-bold ${scoreStyle.text}`}>
                {emotionScore}
              </span>
              <span className="text-slate-500 text-xs">/ 100</span>
            </div>
            {/* Score bar */}
            <div className="mt-3 h-1.5 bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${scoreStyle.bg}`}
                style={{ width: `${emotionScore}%` }}
              />
            </div>
          </div>

        </div>

        {/* ── Main Content Grid ──────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* LEFT — Live Market + Recent Trades */}
          <div className="lg:col-span-2 space-y-6">

            {/* Live Top Coins */}
            <div className="bg-[#161b22] border border-[#30363d] rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#30363d]">
                <h3 className="text-white font-semibold text-sm">
                  Live Market
                </h3>
                <button
                  onClick={() => navigate('/markets')}
                  className="text-blue-400 hover:text-blue-300 text-xs flex items-center gap-1"
                >
                  View all <ArrowUpRight size={12} />
                </button>
              </div>
              <div className="divide-y divide-[#30363d]">
                {topFiveCoins.length === 0 ? (
                  <div className="px-5 py-8 text-center text-slate-500 text-sm">
                    Loading market data...
                  </div>
                ) : (
                  topFiveCoins.map((coin) => (
                    <div
                      key={coin.id}
                      className="flex items-center justify-between px-5 py-3 hover:bg-[#0d1117]/50 transition-colors cursor-pointer"
                      onClick={() => navigate('/markets')}
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={coin.image}
                          alt={coin.name}
                          className="w-8 h-8 rounded-full"
                        />
                        <div>
                          <p className="text-white text-sm font-medium">
                            {coin.name}
                          </p>
                          <p className="text-slate-500 text-xs uppercase">
                            {coin.symbol}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-white text-sm font-medium">
                          {formatPrice(coin.current_price)}
                        </p>
                        <p className={`text-xs font-medium flex items-center justify-end gap-0.5 ${
                          coin.price_change_percentage_24h >= 0
                            ? 'text-green-400'
                            : 'text-red-400'
                        }`}>
                          {coin.price_change_percentage_24h >= 0
                            ? <ArrowUpRight size={12} />
                            : <ArrowDownRight size={12} />
                          }
                          {Math.abs(coin.price_change_percentage_24h?.toFixed(2))}%
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Recent Trades */}
            <div className="bg-[#161b22] border border-[#30363d] rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#30363d]">
                <h3 className="text-white font-semibold text-sm">
                  Recent Trades
                </h3>
                <button
                  onClick={() => navigate('/history')}
                  className="text-blue-400 hover:text-blue-300 text-xs flex items-center gap-1"
                >
                  View all <ArrowUpRight size={12} />
                </button>
              </div>
              <div className="divide-y divide-[#30363d]">
                {recentTrades.length === 0 ? (
                  <div className="px-5 py-8 text-center">
                    <p className="text-slate-500 text-sm">No trades yet</p>
                    <button
                      onClick={() => navigate('/markets')}
                      className="mt-3 text-blue-400 hover:text-blue-300 text-xs"
                    >
                      Go to Markets →
                    </button>
                  </div>
                ) : (
                  recentTrades.map((trade) => (
                    <div
                      key={trade._id}
                      className="flex items-center justify-between px-5 py-3 hover:bg-[#0d1117]/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        {trade.coinImage && (
                          <img
                            src={trade.coinImage}
                            alt={trade.coinName}
                            className="w-8 h-8 rounded-full"
                          />
                        )}
                        <div>
                          <p className="text-white text-sm font-medium">
                            {trade.coinName}
                          </p>
                          <p className="text-slate-500 text-xs">
                            {new Date(trade.timestamp).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          trade.tradeType === 'BUY'
                            ? 'bg-blue-500/20 text-blue-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}>
                          {trade.tradeType}
                        </span>
                        {trade.profitLoss !== null && (
                          <p className={`text-xs mt-1 font-medium ${
                            trade.profitLoss >= 0 ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {trade.profitLoss >= 0 ? '+' : ''}
                            ${trade.profitLoss?.toFixed(2)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

          {/* RIGHT — Stats + Quick Actions */}
          <div className="space-y-6">

            {/* Quick Stats */}
            <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5">
              <h3 className="text-white font-semibold text-sm mb-4">
                Quick Stats
              </h3>
              <div className="space-y-4">

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity size={14} className="text-slate-400" />
                    <span className="text-slate-400 text-sm">Total Trades</span>
                  </div>
                  <span className="text-white font-semibold">{totalTrades}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp size={14} className="text-green-400" />
                    <span className="text-slate-400 text-sm">Win Rate</span>
                  </div>
                  <span className="text-green-400 font-semibold">{winRate}%</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BarChart2 size={14} className="text-blue-400" />
                    <span className="text-slate-400 text-sm">Open Positions</span>
                  </div>
                  <span className="text-white font-semibold">{portfolio.length}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Brain size={14} className={scoreStyle.text} />
                    <span className="text-slate-400 text-sm">Psychology</span>
                  </div>
                  <span className={`font-semibold ${scoreStyle.text}`}>
                    {scoreStyle.label}
                  </span>
                </div>

              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5">
              <h3 className="text-white font-semibold text-sm mb-4">
                Quick Actions
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => navigate('/markets')}
                  className="w-full flex items-center justify-between bg-blue-600/10 hover:bg-blue-600/20 border border-blue-600/20 hover:border-blue-600/40 text-blue-400 rounded-xl px-4 py-3 text-sm font-medium transition-all"
                >
                  <span>Browse Markets</span>
                  <ArrowUpRight size={16} />
                </button>
                <button
                  onClick={() => navigate('/portfolio')}
                  className="w-full flex items-center justify-between bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-600/20 hover:border-indigo-600/40 text-indigo-400 rounded-xl px-4 py-3 text-sm font-medium transition-all"
                >
                  <span>View Portfolio</span>
                  <ArrowUpRight size={16} />
                </button>
                <button
                  onClick={() => navigate('/ai')}
                  className="w-full flex items-center justify-between bg-purple-600/10 hover:bg-purple-600/20 border border-purple-600/20 hover:border-purple-600/40 text-purple-400 rounded-xl px-4 py-3 text-sm font-medium transition-all"
                >
                  <span>AI Analysis</span>
                  <ArrowUpRight size={16} />
                </button>
                <button
                  onClick={() => navigate('/analytics')}
                  className="w-full flex items-center justify-between bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-600/20 hover:border-emerald-600/40 text-emerald-400 rounded-xl px-4 py-3 text-sm font-medium transition-all"
                >
                  <span>View Analytics</span>
                  <ArrowUpRight size={16} />
                </button>
              </div>
            </div>

            {/* AI Psychology Card */}
            <div className={`bg-[#161b22] border rounded-2xl p-5 ${scoreStyle.border}`}>
              <div className="flex items-center gap-2 mb-3">
                <Brain size={16} className={scoreStyle.text} />
                <h3 className="text-white font-semibold text-sm">
                  Psychology Status
                </h3>
              </div>
              <div className="flex items-center justify-between mb-3">
                <span className={`text-3xl font-black ${scoreStyle.text}`}>
                  {emotionScore}
                </span>
                <span className={`text-xs font-bold px-2 py-1 rounded-full border ${scoreStyle.border} ${scoreStyle.text}`}>
                  {scoreStyle.label}
                </span>
              </div>
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden mb-3">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${scoreStyle.bg}`}
                  style={{ width: `${emotionScore}%` }}
                />
              </div>
              <button
                onClick={() => navigate('/ai')}
                className="w-full text-center text-xs text-slate-400 hover:text-white transition-colors"
              >
                Run full analysis →
              </button>
            </div>

          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default Dashboard;