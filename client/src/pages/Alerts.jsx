import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, Trash2, Plus, AlertCircle, Power } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { fetchTopCoins } from '../redux/cryptoSlice';
import {
  fetchAlerts,
  createAlert,
  deleteAlert,
  toggleAlertStatus,
  clearAlertMessages
} from '../redux/alertsSlice';

const Alerts = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { alerts, isLoading, error: alertsError, successMsg } = useSelector(
    (state) => state.alerts
  );
  const { topCoins } = useSelector((state) => state.crypto);

  const [selectedCoinId, setSelectedCoinId] = useState('');
  const [condition,      setCondition]      = useState('ABOVE');
  const [targetPrice,    setTargetPrice]    = useState('');
  const [formError,      setFormError]      = useState('');

  // Fetch alerts and top coins on mount
  useEffect(() => {
    dispatch(fetchAlerts());
    dispatch(fetchTopCoins());
  }, [dispatch]);

  // Set default selected coin once loaded
  useEffect(() => {
    if (topCoins.length > 0 && !selectedCoinId) {
      setSelectedCoinId(topCoins[0].id);
    }
  }, [topCoins, selectedCoinId]);

  // Clear messages after 5 seconds
  useEffect(() => {
    if (successMsg || alertsError) {
      const timer = setTimeout(() => {
        dispatch(clearAlertMessages());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMsg, alertsError, dispatch]);

  const handleCreateAlert = (e) => {
    e.preventDefault();
    setFormError('');

    if (!selectedCoinId) {
      setFormError('Please select a coin.');
      return;
    }
    if (!targetPrice || parseFloat(targetPrice) <= 0) {
      setFormError('Please enter a valid target price.');
      return;
    }

    const coin = topCoins.find((c) => c.id === selectedCoinId);
    if (!coin) {
      setFormError('Selected coin not found.');
      return;
    }

    dispatch(
      createAlert({
        coinId:      coin.id,
        coinName:    coin.name,
        coinSymbol:  coin.symbol.toUpperCase(),
        coinImage:   coin.image,
        targetPrice: parseFloat(targetPrice),
        condition
      })
    ).then((res) => {
      if (!res.error) {
        setTargetPrice('');
      }
    });
  };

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

  // Split alerts
  const activeAlerts    = alerts.filter((a) => !a.isTriggered);
  const triggeredAlerts = alerts.filter((a) => a.isTriggered);
  const selectedCoinObj = topCoins.find((c) => c.id === selectedCoinId);

  return (
    <DashboardLayout title="Price Alerts">
      <div className="space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
          <div>
            <h1 className="text-xl font-bold text-white leading-none">Price Alerts</h1>
            <p className="text-slate-400 text-xs mt-1">Get email alerts when coin prices hit your targets</p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-blue-400 bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] hover:border-blue-500/50 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] px-3.5 py-2.5 rounded-xl transition-all duration-200 cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">Back to Home</span>
          </button>
        </div>

        {/* Notifications */}
        {successMsg && (
          <div className="bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl px-4 py-3 text-sm">
            ✅ {successMsg}
          </div>
        )}
        {alertsError && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl px-4 py-3 text-sm">
            ❌ {alertsError}
          </div>
        )}
        {formError && (
          <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl px-4 py-3 text-sm">
            ⚠️ {formError}
          </div>
        )}

        {/* Create Alert Section */}
        <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5 hover:border-blue-500/20 transition-all duration-300">
          <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Plus size={16} className="text-blue-500" />
            Set New Alert
          </h2>

          <form onSubmit={handleCreateAlert} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            {/* Coin selector */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-slate-400 text-xs font-medium">Select Crypto</label>
              <select
                value={selectedCoinId}
                onChange={(e) => setSelectedCoinId(e.target.value)}
                className="w-full bg-[#0d1117] border border-[#30363d] hover:border-[#444c56] text-white rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-500 transition-colors"
              >
                {topCoins.map((coin) => (
                  <option key={coin.id} value={coin.id}>
                    {coin.name} ({coin.symbol.toUpperCase()}) — {formatPrice(coin.current_price)}
                  </option>
                ))}
              </select>
            </div>

            {/* Condition selector */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-slate-400 text-xs font-medium">Alert Me When Price Is</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full bg-[#0d1117] border border-[#30363d] hover:border-[#444c56] text-white rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-500 transition-colors"
              >
                <option value="ABOVE">Goes Above (📈)</option>
                <option value="BELOW">Goes Below (📉)</option>
              </select>
            </div>

            {/* Target Price input */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-slate-400 text-xs font-medium">
                Target Price (USDT)
                {selectedCoinObj && (
                  <span className="text-slate-500 ml-1.5 font-normal">
                    (Current: {formatPrice(selectedCoinObj.current_price)})
                  </span>
                )}
              </label>
              <input
                type="number"
                step="any"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                placeholder="e.g. 95000"
                className="w-full bg-[#0d1117] border border-[#30363d] hover:border-[#444c56] text-white rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-3 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(59,130,246,0.2)] hover:shadow-[0_0_15px_rgba(59,130,246,0.4)]"
            >
              <Bell size={14} />
              <span>{isLoading ? 'Creating...' : 'Set Alert'}</span>
            </button>
          </form>
        </div>

        {/* Active Alerts List */}
        <div>
          <h2 className="text-base font-bold text-white mb-3.5 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Active Alerts ({activeAlerts.length})
          </h2>

          {activeAlerts.length === 0 ? (
            <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-8 text-center text-slate-400 text-xs">
              <AlertCircle size={28} className="mx-auto text-slate-500 mb-2" />
              No active price alerts set. Use the form above to add one.
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block bg-[#161b22] border border-[#30363d] rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[800px]">
                    <thead>
                      <tr className="border-b border-[#30363d]">
                        <th className="text-left text-xs text-slate-400 font-semibold px-5 py-4">Coin</th>
                        <th className="text-center text-xs text-slate-400 font-semibold px-5 py-4">Condition</th>
                        <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Target Price</th>
                        <th className="text-center text-xs text-slate-400 font-semibold px-5 py-4">Status</th>
                        <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Created At</th>
                        <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#30363d]/50">
                      {activeAlerts.map((alert) => (
                        <tr key={alert._id} className="hover:bg-[#0d1117]/30 transition-colors">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              {alert.coinImage && (
                                <img src={alert.coinImage} alt={alert.coinName} className="w-7 h-7 rounded-full" />
                              )}
                              <div>
                                <span className="text-white text-sm font-medium">{alert.coinName}</span>
                                <span className="text-slate-500 text-xs ml-1.5 uppercase">({alert.coinSymbol})</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-center">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              alert.condition === 'ABOVE'
                                ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                                : 'bg-red-500/10 text-red-400 border border-red-500/20'
                            }`}>
                              {alert.condition === 'ABOVE' ? 'GOES ABOVE 📈' : 'GOES BELOW 📉'}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right text-white font-medium text-sm">
                            {formatPrice(alert.targetPrice)}
                          </td>
                          <td className="px-5 py-4 text-center">
                            <button
                              onClick={() => dispatch(toggleAlertStatus(alert._id))}
                              className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors cursor-pointer ${
                                alert.isActive ? 'bg-blue-600' : 'bg-[#30363d]'
                              }`}
                            >
                              <span
                                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                                  alert.isActive ? 'translate-x-5.5' : 'translate-x-1'
                                }`}
                              />
                            </button>
                          </td>
                          <td className="px-5 py-4 text-right text-slate-500 text-xs">
                            {formatDate(alert.createdAt)}
                          </td>
                          <td className="px-5 py-4 text-right">
                            <button
                              onClick={() => dispatch(deleteAlert(alert._id))}
                              className="text-slate-400 hover:text-red-400 p-1.5 hover:bg-red-950/20 border border-transparent hover:border-red-500/20 rounded-lg transition-all cursor-pointer"
                              title="Delete alert"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-3">
                {activeAlerts.map((alert) => (
                  <div key={alert._id} className="bg-[#161b22] border border-[#30363d] rounded-2xl p-4 flex flex-col space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {alert.coinImage && (
                          <img src={alert.coinImage} alt={alert.coinName} className="w-8 h-8 rounded-full" />
                        )}
                        <div>
                          <div className="text-white text-sm font-semibold">{alert.coinName}</div>
                          <div className="text-slate-500 text-xs uppercase">{alert.coinSymbol}</div>
                        </div>
                      </div>
                      <button
                        onClick={() => dispatch(deleteAlert(alert._id))}
                        className="text-slate-400 hover:text-red-400 p-2 hover:bg-red-950/20 rounded-xl transition-all cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4 py-2 border-t border-b border-[#30363d]/30 text-xs">
                      <div>
                        <span className="text-slate-500">Condition</span>
                        <p className="mt-0.5">
                          <span className={`font-bold text-[10px] px-1.5 py-0.5 rounded ${
                            alert.condition === 'ABOVE' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                          }`}>
                            {alert.condition}
                          </span>
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-500">Target Price</span>
                        <p className="text-white font-semibold mt-0.5">{formatPrice(alert.targetPrice)}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-slate-500 text-[10px]">{formatDate(alert.createdAt)}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400 text-xs">{alert.isActive ? 'Active' : 'Paused'}</span>
                        <button
                          onClick={() => dispatch(toggleAlertStatus(alert._id))}
                          className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors cursor-pointer ${
                            alert.isActive ? 'bg-blue-600' : 'bg-[#30363d]'
                          }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                              alert.isActive ? 'translate-x-5.5' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Triggered Alerts (History) List */}
        <div>
          <h2 className="text-base font-bold text-slate-300 mb-3.5 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-500"></span>
            Triggered Alerts History ({triggeredAlerts.length})
          </h2>

          {triggeredAlerts.length === 0 ? (
            <div className="bg-[#161b22]/40 border border-[#30363d]/70 rounded-2xl p-6 text-center text-slate-500 text-xs">
              No alerts have been triggered yet.
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block bg-[#161b22] border border-[#30363d] rounded-2xl overflow-hidden opacity-80">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[800px]">
                    <thead>
                      <tr className="border-b border-[#30363d]">
                        <th className="text-left text-xs text-slate-400 font-semibold px-5 py-4">Coin</th>
                        <th className="text-center text-xs text-slate-400 font-semibold px-5 py-4">Condition</th>
                        <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Target Price</th>
                        <th className="text-center text-xs text-slate-400 font-semibold px-5 py-4">Status</th>
                        <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Triggered At</th>
                        <th className="text-right text-xs text-slate-400 font-semibold px-5 py-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#30363d]/50">
                      {triggeredAlerts.map((alert) => (
                        <tr key={alert._id} className="hover:bg-[#0d1117]/30 transition-colors">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              {alert.coinImage && (
                                <img src={alert.coinImage} alt={alert.coinName} className="w-7 h-7 rounded-full filter grayscale" />
                              )}
                              <div>
                                <span className="text-slate-300 text-sm font-medium">{alert.coinName}</span>
                                <span className="text-slate-500 text-xs ml-1.5 uppercase">({alert.coinSymbol})</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-center">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-500/10 text-slate-400 border border-slate-500/20">
                              {alert.condition === 'ABOVE' ? 'GOES ABOVE 📈' : 'GOES BELOW 📉'}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right text-slate-300 font-medium text-sm">
                            {formatPrice(alert.targetPrice)}
                          </td>
                          <td className="px-5 py-4 text-center">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                              TRIGGERED ⚡
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right text-slate-500 text-xs">
                            {formatDate(alert.triggeredAt || alert.createdAt)}
                          </td>
                          <td className="px-5 py-4 text-right">
                            <button
                              onClick={() => dispatch(deleteAlert(alert._id))}
                              className="text-slate-400 hover:text-red-400 p-1.5 hover:bg-red-950/20 border border-transparent hover:border-red-500/20 rounded-lg transition-all cursor-pointer"
                              title="Delete history entry"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-3 opacity-90">
                {triggeredAlerts.map((alert) => (
                  <div key={alert._id} className="bg-[#161b22] border border-[#30363d] rounded-2xl p-4 flex flex-col space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {alert.coinImage && (
                          <img src={alert.coinImage} alt={alert.coinName} className="w-8 h-8 rounded-full filter grayscale" />
                        )}
                        <div>
                          <div className="text-slate-300 text-sm font-semibold">{alert.coinName}</div>
                          <div className="text-slate-500 text-xs uppercase">{alert.coinSymbol}</div>
                        </div>
                      </div>
                      <button
                        onClick={() => dispatch(deleteAlert(alert._id))}
                        className="text-slate-400 hover:text-red-400 p-2 hover:bg-red-950/20 rounded-xl transition-all cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4 py-2 border-t border-b border-[#30363d]/30 text-xs">
                      <div>
                        <span className="text-slate-500">Condition</span>
                        <p className="mt-0.5">
                          <span className="font-bold text-[10px] px-1.5 py-0.5 rounded bg-slate-500/10 text-slate-400">
                            {alert.condition}
                          </span>
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-500">Target Price</span>
                        <p className="text-slate-300 font-semibold mt-0.5">{formatPrice(alert.targetPrice)}</p>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-1 text-xs">
                      <span className="text-slate-500 text-[10px]">
                        Triggered: {formatDate(alert.triggeredAt || alert.createdAt)}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        TRIGGERED ⚡
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

      </div>
    </DashboardLayout>
  );
};

export default Alerts;
