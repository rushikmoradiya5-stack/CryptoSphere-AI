import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import {
  fetchWatchlist,
  removeFromWatchlist,
  updateTargetPrice,
  clearWatchlistMessages
} from '../redux/WatchlistSlice';
import { getTopCoins } from '../api/coinGeckoAPI';

const Watchlist = () => {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { items, isLoading, error, successMsg } = useSelector(
    (state) => state.watchlist
  );

  const [livePrices,   setLivePrices]   = useState({});
  const [editingCoin,  setEditingCoin]  = useState(null);
  const [targetInput,  setTargetInput]  = useState('');

  // Fetch watchlist on mount
  useEffect(() => {
    dispatch(fetchWatchlist());
  }, [dispatch]);

  // Fetch live prices
  useEffect(() => {
    if (items.length === 0) return;
    const fetchPrices = async () => {
      try {
        const coins = await getTopCoins(1, 100);
        const priceMap = {};
        coins.forEach((c) => { priceMap[c.id] = c.current_price; });
        setLivePrices(priceMap);
      } catch (err) {
        console.error('Price fetch error:', err);
      }
    };
    fetchPrices();
    const interval = setInterval(fetchPrices, 60000);
    return () => clearInterval(interval);
  }, [items]);

  // Clear messages after 2 seconds
  useEffect(() => {
    if (successMsg || error) {
      setTimeout(() => dispatch(clearWatchlistMessages()), 2000);
    }
  }, [successMsg, error, dispatch]);

  const handleRemove = (coinId) => {
    dispatch(removeFromWatchlist(coinId));
  };

  const handleUpdateTarget = (coinId) => {
    if (!targetInput) return;
    dispatch(updateTargetPrice({
      coinId,
      targetPrice: parseFloat(targetInput)
    }));
    setEditingCoin(null);
    setTargetInput('');
  };

  const formatPrice = (price) => {
    if (!price) return '$0.00';
    if (price >= 1) return `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    return `$${price.toFixed(6)}`;
  };

  const getPriceChange = (coinId, targetPrice) => {
    const current = livePrices[coinId];
    if (!current || !targetPrice) return null;
    const diff    = ((current - targetPrice) / targetPrice * 100).toFixed(2);
    return diff;
  };

  return (
    <DashboardLayout title="Watchlist">
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
          <div>
            <h1 className="text-xl font-bold text-white leading-none">Your Watchlist</h1>
            <p className="text-slate-400 text-xs mt-1">Track your favourite coins and set price targets</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/markets')}
              className="bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] text-white text-xs px-4 py-2.5 rounded-xl font-semibold transition-colors"
            >
              + Add Coins
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-blue-400 bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] hover:border-blue-500/50 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] px-3.5 py-2.5 rounded-xl transition-all duration-200 cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">Back to Home</span>
            </button>
          </div>
        </div>

        {/* Success / Error messages */}
        {successMsg && (
          <div className="bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl px-4 py-3 mb-4 text-sm">
            ✅ {successMsg}
          </div>
        )}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl px-4 py-3 mb-4 text-sm">
            ❌ {error}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && items.length === 0 ? (
          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-16 text-center">
            <p className="text-slate-400 text-lg font-semibold">Your watchlist is empty</p>
            <p className="text-slate-500 text-sm mt-2 mb-6">
              Go to Markets and click the star icon to add coins
            </p>
            <button
              onClick={() => navigate('/markets')}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-5 py-2.5 rounded-xl font-semibold transition-colors"
            >
              Browse Markets
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block bg-[#161b22] border border-[#30363d] rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px]">
                  <thead>
                    <tr className="border-b border-[#30363d]">
                      <th className="text-left text-xs text-slate-400 font-semibold px-5 py-4">Coin</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Current Price</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Target Price</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">vs Target</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Added</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#30363d]/50">
                    {items.map((item) => {
                      const currentPrice = livePrices[item.coinId];
                      const vsTarget     = getPriceChange(item.coinId, item.targetPrice);
                      return (
                        <tr
                          key={item.coinId}
                          className="hover:bg-[#0d1117]/30 transition-colors"
                        >
                          {/* Coin */}
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              {item.coinImage && (
                                <img src={item.coinImage} alt={item.coinName} className="w-8 h-8 rounded-full" />
                              )}
                              <div>
                                <div className="text-white text-sm font-medium">{item.coinName}</div>
                                <div className="text-slate-500 text-xs uppercase">{item.coinSymbol}</div>
                              </div>
                            </div>
                          </td>

                          {/* Current Price */}
                          <td className="px-5 py-4 text-right text-white text-sm font-medium">
                            {currentPrice ? formatPrice(currentPrice) : '...'}
                          </td>

                          {/* Target Price */}
                          <td className="px-5 py-4 text-right text-sm">
                            {editingCoin === item.coinId ? (
                              <div className="flex items-center justify-end gap-2">
                                <input
                                  type="number"
                                  value={targetInput}
                                  onChange={(e) => setTargetInput(e.target.value)}
                                  placeholder="Target $"
                                  className="w-24 bg-[#0d1117] border border-[#30363d] text-white rounded px-2.5 py-1 text-xs focus:outline-none focus:border-blue-500 transition-colors"
                                />
                                <button
                                  onClick={() => handleUpdateTarget(item.coinId)}
                                  className="text-green-400 hover:text-green-300 text-xs font-bold"
                                >
                                  ✓
                                </button>
                                <button
                                  onClick={() => setEditingCoin(null)}
                                  className="text-slate-400 hover:text-white text-xs font-bold"
                                >
                                  ✕
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setEditingCoin(item.coinId);
                                  setTargetInput(item.targetPrice || '');
                                }}
                                className="text-slate-400 hover:text-blue-400 transition-colors text-xs font-medium"
                              >
                                {item.targetPrice ? formatPrice(item.targetPrice) : '+ Set target'}
                              </button>
                            )}
                          </td>

                          {/* vs Target */}
                          <td className="px-5 py-4 text-right text-sm">
                            {vsTarget !== null ? (
                              <span className={parseFloat(vsTarget) >= 0 ? 'text-green-400' : 'text-red-400'}>
                                {parseFloat(vsTarget) >= 0 ? '+' : ''}{vsTarget}%
                              </span>
                            ) : (
                              <span className="text-slate-500">—</span>
                            )}
                          </td>

                          {/* Added date */}
                          <td className="px-5 py-4 text-right text-slate-500 text-xs">
                            {new Date(item.addedAt).toLocaleDateString('en-US', {
                              month: 'short', day: 'numeric', year: 'numeric'
                            })}
                          </td>

                          {/* Actions */}
                          <td className="px-5 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => navigate('/markets')}
                                className="bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white text-xs px-3 py-1.5 rounded-lg transition-all border border-blue-600/20"
                              >
                                Buy
                              </button>
                              <button
                                onClick={() => handleRemove(item.coinId)}
                                className="bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white text-xs px-3 py-1.5 rounded-lg transition-all border border-red-600/20"
                              >
                                Remove
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards View */}
            <div className="md:hidden space-y-4">
              {items.map((item) => {
                const currentPrice = livePrices[item.coinId];
                const vsTarget     = getPriceChange(item.coinId, item.targetPrice);
                return (
                  <div key={item.coinId} className="bg-[#161b22] border border-[#30363d] rounded-2xl p-4 flex flex-col space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {item.coinImage && (
                          <img src={item.coinImage} alt={item.coinName} className="w-9 h-9 rounded-full" />
                        )}
                        <div>
                          <div className="text-white text-sm font-semibold">{item.coinName}</div>
                          <div className="text-slate-500 text-xs uppercase">{item.coinSymbol}</div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => navigate('/markets')}
                          className="bg-blue-600/10 hover:bg-blue-600 border border-blue-600/20 text-blue-400 hover:text-white text-xs px-3.5 py-1.5 rounded-lg transition-all"
                        >
                          Buy
                        </button>
                        <button
                          onClick={() => handleRemove(item.coinId)}
                          className="bg-red-600/10 hover:bg-red-600 border border-red-600/20 text-red-400 hover:text-white text-xs px-3.5 py-1.5 rounded-lg transition-all"
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 py-2 border-t border-b border-[#30363d]/30 text-xs">
                      <div>
                        <span className="text-slate-500">Current Price</span>
                        <p className="text-white font-semibold mt-0.5">
                          {currentPrice ? formatPrice(currentPrice) : '...'}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-500">Target Price</span>
                        <div className="mt-0.5">
                          {editingCoin === item.coinId ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                value={targetInput}
                                onChange={(e) => setTargetInput(e.target.value)}
                                placeholder="Target $"
                                className="w-20 bg-[#0d1117] border border-[#30363d] text-white rounded px-2 py-0.5 text-xs focus:outline-none focus:border-blue-500"
                              />
                              <button
                                onClick={() => handleUpdateTarget(item.coinId)}
                                className="text-green-400 hover:text-green-300 font-bold"
                              >
                                ✓
                              </button>
                              <button
                                onClick={() => setEditingCoin(null)}
                                className="text-slate-400 hover:text-white font-bold"
                              >
                                ✕
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setEditingCoin(item.coinId);
                                setTargetInput(item.targetPrice || '');
                              }}
                              className="text-slate-400 hover:text-blue-400 transition-colors font-medium"
                            >
                              {item.targetPrice ? formatPrice(item.targetPrice) : '+ Set target'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-xs pt-1">
                      <span className="text-slate-500">
                        Added: {new Date(item.addedAt).toLocaleDateString()}
                      </span>
                      {vsTarget !== null ? (
                        <span className={`font-semibold ${parseFloat(vsTarget) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          vs Target: {parseFloat(vsTarget) >= 0 ? '+' : ''}{vsTarget}%
                        </span>
                      ) : (
                        <span className="text-slate-500">vs Target: —</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Watchlist;