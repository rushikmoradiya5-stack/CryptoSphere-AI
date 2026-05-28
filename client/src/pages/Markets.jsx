import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { fetchTopCoins } from '../redux/cryptoSlice';
import { buyCoin, clearTradeMessages } from '../redux/tradeSlice';
import { fetchWatchlist, addToWatchlist } from '../redux/WatchlistSlice';

const Markets = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { topCoins, isLoading, error, lastUpdated } = useSelector(
    (state) => state.crypto
  );
  const {
    isLoading: tradeLoading,
    error: tradeError,
    successMsg,
    balance
  } = useSelector((state) => state.trade);
  const { items: watchlistItems } = useSelector((state) => state.watchlist);
  const isInWatchlist = (coinId) => 
    watchlistItems?.some((item) => item.coinId === coinId) || false;

  const handleAddToWatchlist = (coin) => {
    dispatch(addToWatchlist({
      coinId:     coin.id,
      coinName:   coin.name,
      coinSymbol: coin.symbol.toUpperCase(),
      coinImage:  coin.image
    }));
  };

  const [search,       setSearch]       = useState('');
  const [buyModal,     setBuyModal]     = useState(false);
  const [selectedCoin, setSelectedCoin] = useState(null);
  const [quantity,     setQuantity]     = useState('');

  // Fetch coins and watchlist on mount, and coins every 60 seconds
  useEffect(() => {
    dispatch(fetchTopCoins());
    dispatch(fetchWatchlist());
    const interval = setInterval(() => dispatch(fetchTopCoins()), 60000);
    return () => clearInterval(interval);
  }, [dispatch]);

  // Close modal on success
  useEffect(() => {
    if (successMsg) {
      setTimeout(() => {
        setBuyModal(false);
        setQuantity('');
        dispatch(clearTradeMessages());
      }, 1500);
    }
  }, [successMsg, dispatch]);

  const filteredCoins = topCoins.filter((coin) =>
    coin.name.toLowerCase().includes(search.toLowerCase()) ||
    coin.symbol.toLowerCase().includes(search.toLowerCase())
  );

  const formatPrice = (price) => {
    if (price >= 1) return `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    return `$${price.toFixed(6)}`;
  };

  const formatMarketCap = (cap) => {
    if (cap >= 1e12) return `$${(cap / 1e12).toFixed(2)}T`;
    if (cap >= 1e9)  return `$${(cap / 1e9).toFixed(2)}B`;
    if (cap >= 1e6)  return `$${(cap / 1e6).toFixed(2)}M`;
    return `$${cap?.toLocaleString()}`;
  };


  const openBuyModal = (coin) => {
    setSelectedCoin(coin);
    setQuantity('');
    dispatch(clearTradeMessages());
    setBuyModal(true);
  };

  const handleBuy = () => {
    if (!quantity || quantity <= 0) return;
    dispatch(buyCoin({
      coinId:       selectedCoin.id,
      coinName:     selectedCoin.name,
      coinSymbol:   selectedCoin.symbol.toUpperCase(),
      coinImage:    selectedCoin.image,
      quantity:     parseFloat(quantity),
      currentPrice: selectedCoin.current_price
    }));
  };

  const totalCost = selectedCoin && quantity
    ? (parseFloat(quantity) * selectedCoin.current_price).toFixed(2)
    : '0.00';

  return (
    <DashboardLayout title="Markets">
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
          <div>
            <h1 className="text-xl font-bold text-white leading-none">Market Assets</h1>
            <p className="text-slate-400 text-xs mt-1">
              Live prices powered by CoinGecko
              {lastUpdated && (
                <span className="ml-2 text-slate-500">
                  · Updated {new Date(lastUpdated).toLocaleTimeString()}
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => dispatch(fetchTopCoins())}
              className="bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] text-white text-xs px-4 py-2.5 rounded-xl font-semibold transition-colors"
            >
              Refresh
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

        {/* Search */}
        <div>
          <input
            type="text"
            placeholder="Search coins..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-sm bg-[#161b22] border border-[#30363d] text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors placeholder-slate-500"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 text-sm">
            {error} — CoinGecko rate limit. Wait 1 minute and refresh.
          </div>
        )}

        {/* Loading */}
        {isLoading && topCoins.length === 0 && (
          <div className="text-center py-20 text-slate-400">
            Loading live prices...
          </div>
        )}

        {/* Coins Table (Desktop) / Cards (Mobile) */}
        {topCoins.length > 0 && (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block bg-[#161b22] border border-[#30363d] rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px]">
                  <thead>
                    <tr className="border-b border-[#30363d]">
                      <th className="text-left text-xs text-slate-400 font-semibold px-5 py-4">#</th>
                      <th className="text-left text-xs text-slate-400 font-semibold px-5 py-4">Coin</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Price</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">24h %</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Market Cap</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Volume 24h</th>
                      <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#30363d]/50">
                    {filteredCoins.map((coin) => (
                      <tr
                        key={coin.id}
                        className="hover:bg-[#0d1117]/30 transition-colors"
                      >
                        <td className="px-5 py-4 text-slate-500 text-sm">{coin.market_cap_rank}</td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <img src={coin.image} alt={coin.name} className="w-8 h-8 rounded-full" />
                            <div>
                              <div className="text-white text-sm font-medium">{coin.name}</div>
                              <div className="text-slate-500 text-xs uppercase">{coin.symbol}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-right text-white text-sm font-medium">
                          {formatPrice(coin.current_price)}
                        </td>
                        <td className="px-5 py-4 text-right text-sm font-medium">
                          <span className={coin.price_change_percentage_24h >= 0 ? 'text-green-400' : 'text-red-400'}>
                            {coin.price_change_percentage_24h >= 0 ? '+' : ''}
                            {coin.price_change_percentage_24h?.toFixed(2)}%
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right text-slate-300 text-sm">
                          {formatMarketCap(coin.market_cap)}
                        </td>
                        <td className="px-5 py-4 text-right text-slate-300 text-sm">
                          {formatMarketCap(coin.total_volume)}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleAddToWatchlist(coin)}
                              disabled={isInWatchlist(coin.id)}
                              className={`text-xs px-3 py-1.5 rounded-lg transition-all border ${
                                isInWatchlist(coin.id)
                                  ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20 cursor-not-allowed'
                                  : 'bg-[#30363d]/20 hover:bg-yellow-500/10 text-slate-400 hover:text-yellow-500 border-[#30363d]/30 hover:border-yellow-500/20'
                              }`}
                            >
                              {isInWatchlist(coin.id) ? '★' : '☆'}
                            </button>
                            <button
                              onClick={() => openBuyModal(coin)}
                              className="bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white text-xs px-3.5 py-1.5 rounded-lg transition-all border border-blue-600/20 hover:border-blue-600"
                            >
                              Buy
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards View */}
            <div className="md:hidden space-y-4">
              {filteredCoins.map((coin) => (
                <div key={coin.id} className="bg-[#161b22] border border-[#30363d] rounded-2xl p-4 flex flex-col space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={coin.image} alt={coin.name} className="w-9 h-9 rounded-full" />
                      <div>
                        <div className="text-white text-sm font-semibold">{coin.name}</div>
                        <div className="text-slate-500 text-xs uppercase">{coin.symbol}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-white text-sm font-bold">{formatPrice(coin.current_price)}</div>
                      <span className={`text-xs font-semibold ${coin.price_change_percentage_24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {coin.price_change_percentage_24h >= 0 ? '+' : ''}{coin.price_change_percentage_24h?.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 py-2 border-t border-b border-[#30363d]/30 text-xs">
                    <div>
                      <span className="text-slate-500">Market Cap</span>
                      <p className="text-slate-300 font-medium">{formatMarketCap(coin.market_cap)}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Volume (24h)</span>
                      <p className="text-slate-300 font-medium">{formatMarketCap(coin.total_volume)}</p>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => handleAddToWatchlist(coin)}
                      disabled={isInWatchlist(coin.id)}
                      className={`flex-1 text-xs py-2.5 rounded-xl transition-all border text-center font-semibold ${
                        isInWatchlist(coin.id)
                          ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20 cursor-not-allowed'
                          : 'bg-[#30363d]/20 hover:bg-yellow-500/10 text-slate-400 hover:text-yellow-500 border-[#30363d]/30 hover:border-yellow-500/20'
                      }`}
                    >
                      {isInWatchlist(coin.id) ? '★ Watchlisted' : '☆ Watchlist'}
                    </button>
                    <button
                      onClick={() => openBuyModal(coin)}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs py-2.5 rounded-xl font-semibold transition-all shadow-md shadow-blue-600/10"
                    >
                      Buy
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* BUY MODAL */}
        {buyModal && selectedCoin && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4 backdrop-blur-sm">
            <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-6 w-full max-w-md">

              {/* Modal header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <img src={selectedCoin.image} alt={selectedCoin.name} className="w-10 h-10 rounded-full" />
                  <div>
                    <h3 className="text-white font-semibold">{selectedCoin.name}</h3>
                    <p className="text-slate-400 text-sm">{formatPrice(selectedCoin.current_price)}</p>
                  </div>
                </div>
                <button
                  onClick={() => setBuyModal(false)}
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

              {/* Trade error */}
              {tradeError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl px-4 py-3 mb-4 text-sm">
                  ❌ {tradeError}
                </div>
              )}

              {/* Quantity input */}
              <div className="mb-4">
                <label className="block text-xs text-slate-400 uppercase tracking-wider mb-2">
                  Quantity ({selectedCoin.symbol.toUpperCase()})
                </label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="0.00"
                  min="0"
                  step="0.000001"
                  className="w-full bg-[#0d1117] border border-[#30363d] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              {/* Cost summary */}
              <div className="bg-[#0d1117] border border-[#30363d]/50 rounded-xl p-4 mb-6 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Price per coin</span>
                  <span className="text-white">{formatPrice(selectedCoin.current_price)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Quantity</span>
                  <span className="text-white">{quantity || '0'} {selectedCoin.symbol.toUpperCase()}</span>
                </div>
                <div className="border-t border-[#30363d] pt-2 flex justify-between text-sm font-semibold">
                  <span className="text-slate-300">Total Cost</span>
                  <span className="text-blue-400">${totalCost} USDT</span>
                </div>
              </div>

              {/* Buy button */}
              <button
                onClick={handleBuy}
                disabled={tradeLoading || !quantity || quantity <= 0}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-semibold rounded-xl py-3 text-sm transition-colors"
              >
                {tradeLoading ? 'Processing...' : `Buy ${selectedCoin.symbol.toUpperCase()}`}
              </button>

            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default Markets;