import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { fetchTradeHistory } from '../redux/tradeSlice';

const TradeHistory = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { tradeHistory, isLoading } = useSelector((state) => state.trade);

  useEffect(() => {
    dispatch(fetchTradeHistory());
  }, [dispatch]);

  const formatPrice = (price) => {
    if (!price) return '$0.00';
    if (price >= 1) return `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    return `$${price.toFixed(6)}`;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-US', {
      month:  'short',
      day:    'numeric',
      year:   'numeric',
      hour:   '2-digit',
      minute: '2-digit'
    });
  };

  // Stats calculations
  const totalTrades  = tradeHistory.length;
  const buyTrades    = tradeHistory.filter((t) => t.tradeType === 'BUY').length;
  const sellTrades   = tradeHistory.filter((t) => t.tradeType === 'SELL').length;
  const totalPnL     = tradeHistory
    .filter((t) => t.profitLoss !== null)
    .reduce((sum, t) => sum + t.profitLoss, 0);
  const winningTrades = tradeHistory.filter((t) => t.profitLoss > 0).length;
  const losingTrades  = tradeHistory.filter((t) => t.profitLoss < 0).length;
  const winRate       = sellTrades > 0
    ? ((winningTrades / sellTrades) * 100).toFixed(1)
    : '0.0';

  return (
    <DashboardLayout title="Trade History">
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
          <div>
            <h1 className="text-xl font-bold text-white leading-none">Trade History</h1>
            <p className="text-slate-400 text-xs mt-1">All your buy and sell transactions</p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-blue-400 bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] hover:border-blue-500/50 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] px-3.5 py-2.5 rounded-xl transition-all duration-200 cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">Back to Home</span>
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">

          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-4 hover:border-blue-500/30 transition-all duration-300">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">
              Total Trades
            </p>
            <p className="text-white text-xl font-bold">{totalTrades}</p>
          </div>

          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-4 hover:border-blue-500/30 transition-all duration-300">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">
              Buy Orders
            </p>
            <p className="text-blue-400 text-xl font-bold">{buyTrades}</p>
          </div>

          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-4 hover:border-red-500/30 transition-all duration-300">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">
              Sell Orders
            </p>
            <p className="text-red-400 text-xl font-bold">{sellTrades}</p>
          </div>

          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-4 hover:border-green-500/30 transition-all duration-300">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">
              Win Rate
            </p>
            <p className="text-green-400 text-xl font-bold">{winRate}%</p>
          </div>

          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-4 hover:border-green-500/30 transition-all duration-300">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">
              Winning
            </p>
            <p className="text-green-400 text-xl font-bold">{winningTrades}</p>
          </div>

          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-4 hover:border-emerald-500/30 transition-all duration-300">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">
              Total P&L
            </p>
            <p className={`text-xl font-bold ${totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {totalPnL >= 0 ? '+' : ''}${totalPnL.toFixed(2)}
            </p>
          </div>

        </div>

        {/* Trade Table */}
        {isLoading && tradeHistory.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            Loading trade history...
          </div>
        ) : tradeHistory.length === 0 ? (
          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-16 text-center">
            <p className="text-slate-400 text-lg font-semibold">No trades yet</p>
            <p className="text-slate-500 text-sm mt-2 mb-6">
              Go to Markets and make your first trade!
            </p>
            <button
              onClick={() => navigate('/markets')}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-5 py-2.5 rounded-xl font-semibold transition-colors"
            >
              Go to Markets
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block bg-[#161b22] border border-[#30363d] rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px]">
                  <thead>
                    <tr className="border-b border-[#30363d]">
                      <th className="text-left text-xs text-slate-400 font-semibold px-5 py-4">Coin</th>
                      <th className="text-center text-xs text-slate-400 font-semibold px-5 py-4">Type</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Quantity</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Buy Price</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Sell Price</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">P&L</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Status</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#30363d]/50">
                    {tradeHistory.map((trade) => (
                      <tr
                        key={trade._id}
                        className="hover:bg-[#0d1117]/30 transition-colors"
                      >
                        {/* Coin */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {trade.coinImage && (
                              <img
                                src={trade.coinImage}
                                alt={trade.coinName}
                                className="w-7 h-7 rounded-full"
                              />
                            )}
                            <div>
                              <div className="text-white text-sm font-medium">
                                {trade.coinName}
                              </div>
                              <div className="text-slate-500 text-xs uppercase">
                                {trade.coinSymbol}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Type */}
                        <td className="px-5 py-4 text-center">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                            trade.tradeType === 'BUY'
                              ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                              : 'bg-red-500/10 text-red-400 border border-red-500/20'
                          }`}>
                            {trade.tradeType}
                          </span>
                        </td>

                        {/* Quantity */}
                        <td className="px-5 py-4 text-right text-white text-sm">
                          {trade.quantity.toFixed(6)}
                        </td>

                        {/* Buy Price */}
                        <td className="px-5 py-4 text-right text-slate-300 text-sm">
                          {formatPrice(trade.buyPrice)}
                        </td>

                        {/* Sell Price */}
                        <td className="px-5 py-4 text-right text-slate-300 text-sm">
                          {trade.sellPrice ? formatPrice(trade.sellPrice) : '—'}
                        </td>

                        {/* P&L */}
                        <td className="px-5 py-4 text-right text-sm font-medium">
                          {trade.profitLoss !== null ? (
                            <div>
                              <div className={trade.profitLoss >= 0 ? 'text-green-400' : 'text-red-400'}>
                                {trade.profitLoss >= 0 ? '+' : ''}
                                ${trade.profitLoss.toFixed(2)}
                              </div>
                              <div className={`text-xs ${trade.profitLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                {trade.profitLossPercent >= 0 ? '+' : ''}
                                {trade.profitLossPercent?.toFixed(2)}%
                              </div>
                            </div>
                          ) : (
                            <span className="text-slate-500">—</span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="px-5 py-4 text-right">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            trade.status === 'OPEN'
                              ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                              : 'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                          }`}>
                            {trade.status}
                          </span>
                        </td>

                        {/* Date */}
                        <td className="px-5 py-4 text-right text-slate-500 text-xs">
                          {formatDate(trade.timestamp)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards View */}
            <div className="md:hidden space-y-4">
              {tradeHistory.map((trade) => (
                <div key={trade._id} className="bg-[#161b22] border border-[#30363d] rounded-2xl p-4 flex flex-col space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {trade.coinImage && (
                        <img src={trade.coinImage} alt={trade.coinName} className="w-8 h-8 rounded-full" />
                      )}
                      <div>
                        <div className="text-white text-sm font-semibold">{trade.coinName}</div>
                        <div className="text-slate-500 text-xs uppercase">{trade.coinSymbol}</div>
                      </div>
                    </div>
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                      trade.status === 'OPEN'
                        ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                        : 'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                    }`}>
                      {trade.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 py-2 border-t border-b border-[#30363d]/30 text-xs">
                    <div>
                      <span className="text-slate-500">Type & Qty</span>
                      <p className="mt-0.5">
                        <span className={`font-bold mr-1.5 ${
                          trade.tradeType === 'BUY' ? 'text-blue-400' : 'text-red-400'
                        }`}>
                          {trade.tradeType}
                        </span>
                        <span className="text-white font-medium">{trade.quantity.toFixed(6)}</span>
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">P&L Performance</span>
                      <p className="mt-0.5">
                        {trade.profitLoss !== null ? (
                          <span className={`font-semibold ${trade.profitLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {trade.profitLoss >= 0 ? '+' : ''}${trade.profitLoss.toFixed(2)} ({trade.profitLossPercent?.toFixed(2)}%)
                          </span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-xs text-slate-500 pt-1">
                    <span>Buy: {formatPrice(trade.buyPrice)} | Sell: {trade.sellPrice ? formatPrice(trade.sellPrice) : '—'}</span>
                    <span>{formatDate(trade.timestamp)}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default TradeHistory;