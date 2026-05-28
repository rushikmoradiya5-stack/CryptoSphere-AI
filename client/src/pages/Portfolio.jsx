import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { fetchPortfolio, fetchBalance, sellCoin, clearTradeMessages } from '../redux/tradeSlice';
import { getTopCoins } from '../api/coinGeckoAPI';

const Portfolio = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    portfolio,
    balance,
    isLoading,
    error,
    successMsg
  } = useSelector((state) => state.trade);

  const [livePrices,    setLivePrices]    = useState({});
  const [sellModal,     setSellModal]     = useState(false);
  const [selectedCoin,  setSelectedCoin]  = useState(null);
  const [sellQuantity,  setSellQuantity]  = useState('');
  const [pricesLoading, setPricesLoading] = useState(false);

  // Fetch portfolio and balance on mount
  useEffect(() => {
    dispatch(fetchPortfolio());
    dispatch(fetchBalance());
  }, [dispatch]);

  // Fetch live prices for portfolio coins with background polling
  useEffect(() => {
    if (portfolio.length === 0) return;
    const fetchLivePrices = async (isSilent = false) => {
      if (!isSilent) setPricesLoading(true);
      try {
        const coins = await getTopCoins(1, 100);
        const priceMap = {};
        coins.forEach((coin) => {
          priceMap[coin.id] = coin.current_price;
        });
        setLivePrices(priceMap);
      } catch (err) {
        console.error('Price fetch error:', err);
      } finally {
        if (!isSilent) setPricesLoading(false);
      }
    };
    fetchLivePrices(false);
    const interval = setInterval(() => fetchLivePrices(true), 15000);
    return () => clearInterval(interval);
  }, [portfolio]);

  // Close modal on success
  useEffect(() => {
    if (successMsg) {
      setTimeout(() => {
        setSellModal(false);
        setSellQuantity('');
        dispatch(clearTradeMessages());
        dispatch(fetchPortfolio());
        dispatch(fetchBalance());
      }, 1500);
    }
  }, [successMsg, dispatch]);

  const openSellModal = (holding) => {
    setSelectedCoin(holding);
    setSellQuantity('');
    dispatch(clearTradeMessages());
    setSellModal(true);
  };

  const handleSell = () => {
    if (!sellQuantity || sellQuantity <= 0) return;
    dispatch(sellCoin({
      coinId:       selectedCoin.coinId,
      coinSymbol:   selectedCoin.coinSymbol,
      quantity:     parseFloat(sellQuantity),
      currentPrice: livePrices[selectedCoin.coinId] || selectedCoin.avgBuyPrice
    }));
  };

  const formatPrice = (price) => {
    if (!price) return '$0.00';
    if (price >= 1) return `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    return `$${price.toFixed(6)}`;
  };

  // Calculate P&L for each holding
  const getPnL = (holding) => {
    const currentPrice = livePrices[holding.coinId] || holding.avgBuyPrice;
    const currentValue = holding.quantity * currentPrice;
    const invested     = holding.totalInvested !== undefined && holding.totalInvested !== null
      ? holding.totalInvested
      : holding.quantity * holding.avgBuyPrice;
    const pnl          = currentValue - invested;
    const pnlPercent   = invested > 0 ? ((pnl / invested) * 100).toFixed(2) : '0.00';
    return { currentValue, pnl, pnlPercent, currentPrice };
  };

  // Total portfolio value
  const totalPortfolioValue = portfolio.reduce((total, holding) => {
    const currentPrice = livePrices[holding.coinId] || holding.avgBuyPrice;
    return total + (holding.quantity * currentPrice);
  }, 0);

  const totalInvested = portfolio.reduce((total, h) => {
    const invested = h.totalInvested !== undefined && h.totalInvested !== null
      ? h.totalInvested
      : h.quantity * h.avgBuyPrice;
    return total + invested;
  }, 0);
  const totalPnL      = totalPortfolioValue - totalInvested;

  const sellTotal = selectedCoin && sellQuantity
    ? (parseFloat(sellQuantity) * (livePrices[selectedCoin?.coinId] || selectedCoin?.avgBuyPrice)).toFixed(2)
    : '0.00';

  return (
    <DashboardLayout title="Portfolio">
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
          <div>
            <h1 className="text-xl font-bold text-white leading-none">Portfolio Holdings</h1>
            <p className="text-slate-400 text-xs mt-1">Your crypto assets and performance</p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-blue-400 bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] hover:border-blue-500/50 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] px-3.5 py-2.5 rounded-xl transition-all duration-200 cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">Back to Home</span>
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">

          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5 hover:border-blue-500/30 transition-all duration-300">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">USDT Balance</p>
            <p className="text-white text-xl font-bold">${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>

          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5 hover:border-indigo-500/30 transition-all duration-300">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Portfolio Value</p>
            <p className="text-white text-xl font-bold">${totalPortfolioValue.toFixed(2)}</p>
          </div>

          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5 hover:border-purple-500/30 transition-all duration-300">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Total Invested</p>
            <p className="text-white text-xl font-bold">${totalInvested.toFixed(2)}</p>
          </div>

          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5 hover:border-emerald-500/30 transition-all duration-300">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Total P&L</p>
            <p className={`text-xl font-bold ${totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {totalPnL >= 0 ? '+' : ''}${totalPnL.toFixed(2)}
            </p>
          </div>

        </div>

        {/* Holdings Table */}
        {isLoading && portfolio.length === 0 ? (
          <div className="text-center py-20 text-slate-400">Loading portfolio...</div>
        ) : portfolio.length === 0 ? (
          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-16 text-center">
            <p className="text-slate-400 text-lg font-semibold">No holdings yet</p>
            <p className="text-slate-500 text-sm mt-2 mb-6">Go to Markets and buy some crypto!</p>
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
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Holdings</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Avg Buy Price</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Current Price</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Current Value</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">P&L</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#30363d]/50">
                    {portfolio.map((holding) => {
                      const { currentValue, pnl, pnlPercent, currentPrice } = getPnL(holding);
                      return (
                        <tr
                          key={holding.coinId}
                          className="hover:bg-[#0d1117]/30 transition-colors"
                        >
                          {/* Coin */}
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              {holding.coinImage && (
                                <img src={holding.coinImage} alt={holding.coinName} className="w-8 h-8 rounded-full" />
                              )}
                              <div>
                                <div className="text-white text-sm font-medium">{holding.coinName}</div>
                                <div className="text-slate-500 text-xs uppercase">{holding.coinSymbol}</div>
                              </div>
                            </div>
                          </td>

                          {/* Holdings */}
                          <td className="px-5 py-4 text-right text-white text-sm">
                            {holding.quantity.toFixed(6)} {holding.coinSymbol}
                          </td>

                          {/* Avg Buy Price */}
                          <td className="px-5 py-4 text-right text-slate-300 text-sm">
                            {formatPrice(holding.avgBuyPrice)}
                          </td>

                          {/* Current Price */}
                          <td className="px-5 py-4 text-right text-white text-sm">
                            {pricesLoading ? '...' : formatPrice(currentPrice)}
                          </td>

                          {/* Current Value */}
                          <td className="px-5 py-4 text-right text-white text-sm font-medium">
                            ${currentValue.toFixed(2)}
                          </td>

                          {/* P&L */}
                          <td className="px-5 py-4 text-right text-sm font-medium">
                            <div className={pnl >= 0 ? 'text-green-400' : 'text-red-400'}>
                              {pnl >= 0 ? '+' : ''}${pnl.toFixed(2)}
                            </div>
                            <div className={`text-xs ${pnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                              {pnl >= 0 ? '+' : ''}{pnlPercent}%
                            </div>
                          </td>

                          {/* Sell button */}
                          <td className="px-5 py-4 text-right">
                            <button
                              onClick={() => openSellModal(holding)}
                              className="bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white text-xs px-3.5 py-1.5 rounded-lg transition-all border border-red-600/20 hover:border-red-600"
                            >
                              Sell
                            </button>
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
              {portfolio.map((holding) => {
                const { currentValue, pnl, pnlPercent, currentPrice } = getPnL(holding);
                return (
                  <div key={holding.coinId} className="bg-[#161b22] border border-[#30363d] rounded-2xl p-4 flex flex-col space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {holding.coinImage && (
                          <img src={holding.coinImage} alt={holding.coinName} className="w-9 h-9 rounded-full" />
                        )}
                        <div>
                          <div className="text-white text-sm font-semibold">{holding.coinName}</div>
                          <div className="text-slate-500 text-xs uppercase">{holding.coinSymbol}</div>
                        </div>
                      </div>
                      <button
                        onClick={() => openSellModal(holding)}
                        className="bg-red-600/10 hover:bg-red-600 border border-red-600/20 hover:border-red-600 text-red-400 hover:text-white text-xs px-5 py-2 rounded-xl font-semibold transition-all"
                      >
                        Sell
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4 py-2 border-t border-b border-[#30363d]/30 text-xs">
                      <div>
                        <span className="text-slate-500">Holdings</span>
                        <p className="text-white font-semibold mt-0.5">
                          {holding.quantity.toFixed(6)} {holding.coinSymbol}
                        </p>
                        <p className="text-slate-400 mt-0.5">${currentValue.toFixed(2)}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">P&L Performance</span>
                        <p className={`font-semibold mt-0.5 ${pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {pnl >= 0 ? '+' : ''}${pnl.toFixed(2)}
                        </p>
                        <span className={`text-[10px] font-bold ${pnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {pnl >= 0 ? '+' : ''}{pnlPercent}%
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between text-xs text-slate-400 pt-1">
                      <span>Avg Buy: {formatPrice(holding.avgBuyPrice)}</span>
                      <span>Current: {pricesLoading ? '...' : formatPrice(currentPrice)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* SELL MODAL */}
        {sellModal && selectedCoin && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4 backdrop-blur-sm">
            <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-6 w-full max-w-md">

              {/* Modal header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  {selectedCoin.coinImage && (
                    <img src={selectedCoin.coinImage} alt={selectedCoin.coinName} className="w-10 h-10 rounded-full" />
                  )}
                  <div>
                    <h3 className="text-white font-semibold">Sell {selectedCoin.coinName}</h3>
                    <p className="text-slate-400 text-sm">
                      Available: {selectedCoin.quantity.toFixed(6)} {selectedCoin.coinSymbol}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSellModal(false)}
                  className="text-slate-400 hover:text-white text-xl"
                >
                  ✕
                </button>
              </div>

              {/* Success message */}
              {successMsg && (
                <div className="bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl px-4 py-3 mb-4 text-sm">
                  ✅ {successMsg}
                </div>
              )}

              {/* Error message */}
              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl px-4 py-3 mb-4 text-sm">
                  ❌ {error}
                </div>
              )}

              {/* Quantity input */}
              <div className="mb-4">
                <label className="block text-xs text-slate-400 uppercase tracking-wider mb-2">
                  Quantity to Sell ({selectedCoin.coinSymbol})
                </label>
                <input
                  type="number"
                  value={sellQuantity}
                  onChange={(e) => setSellQuantity(e.target.value)}
                  placeholder="0.00"
                  max={selectedCoin.quantity}
                  min="0"
                  step="0.000001"
                  className="w-full bg-[#0d1117] border border-[#30363d] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500 transition-colors"
                />
                {/* Max button */}
                <button
                  onClick={() => setSellQuantity(selectedCoin.quantity.toString())}
                  className="mt-2 text-xs text-blue-400 hover:text-blue-300 font-medium"
                >
                  Sell Max ({selectedCoin.quantity.toFixed(6)} {selectedCoin.coinSymbol})
                </button>
              </div>

              {/* Summary */}
              <div className="bg-[#0d1117] border border-[#30363d]/50 rounded-xl p-4 mb-6 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Current Price</span>
                  <span className="text-white">
                    {formatPrice(livePrices[selectedCoin.coinId] || selectedCoin.avgBuyPrice)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Avg Buy Price</span>
                  <span className="text-white">{formatPrice(selectedCoin.avgBuyPrice)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Quantity</span>
                  <span className="text-white">{sellQuantity || '0'} {selectedCoin.coinSymbol}</span>
                </div>
                <div className="border-t border-[#30363d] pt-2 flex justify-between text-sm font-semibold">
                  <span className="text-slate-300">You Receive</span>
                  <span className="text-green-400">${sellTotal} USDT</span>
                </div>
              </div>

              {/* Sell button */}
              <button
                onClick={handleSell}
                disabled={isLoading || !sellQuantity || sellQuantity <= 0}
                className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-800 disabled:cursor-not-allowed text-white font-semibold rounded-xl py-3 text-sm transition-colors"
              >
                {isLoading ? 'Processing...' : `Sell ${selectedCoin.coinSymbol}`}
              </button>

            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Portfolio;