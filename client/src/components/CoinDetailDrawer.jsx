import React, { useState, useRef, useEffect } from 'react';
import { X, Calendar, Sparkles, Brain, ArrowUpRight, ArrowDownRight, Info } from 'lucide-react';

/**
 * Generates a stable simulated price history for the selected coin.
 */
const getPriceHistory = (symbol, currentPrice) => {
  const seed = symbol.charCodeAt(0) + (symbol.charCodeAt(1) || 65);
  let tempRand = seed;
  
  const nextRand = () => {
    tempRand = (tempRand * 1664525 + 1013904223) % 4294967296;
    return tempRand / 4294967296;
  };

  const points = 24;
  const history = [];
  let price = currentPrice * 0.94; // Start slightly lower

  for (let i = 0; i < points; i++) {
    // Generate simulated price swings
    const change = 0.98 + nextRand() * 0.042; // -2% to +2.2%
    price = price * change;
    history.push({
      time: `${23 - i}h ago`,
      price: price
    });
  }

  // Force the last point to equal the current price
  history[points - 1].price = currentPrice;
  return history;
};

/**
 * CoinDetailDrawer Component.
 * Slides up/over to show live-looking charts, asset stats, and historical rationales.
 */
const CoinDetailDrawer = ({ coin, isOpen, onClose, transactions }) => {
  if (!isOpen || !coin) return null;

  const [activeTab, setActiveTab] = useState('1D');
  const [chartHistory, setChartHistory] = useState([]);
  
  // Hover Tooltip States
  const [hoverIndex, setHoverIndex] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const svgRef = useRef(null);

  useEffect(() => {
    if (coin) {
      setChartHistory(getPriceHistory(coin.symbol, coin.currentPrice));
      setHoverIndex(null);
    }
  }, [coin]);

  // Filter transactions for this coin
  const coinTx = transactions.filter(t => t.coin === coin.symbol);

  // SVG Chart Math
  const prices = chartHistory.map(h => h.price);
  const minPrice = prices.length ? Math.min(...prices) * 0.995 : 0;
  const maxPrice = prices.length ? Math.max(...prices) * 1.005 : 100;
  const priceRange = maxPrice - minPrice;

  const width = 400;
  const height = 180;
  const paddingX = 10;
  const paddingY = 20;

  // Convert price list to SVG coordinates
  const svgPoints = chartHistory.map((p, idx) => {
    const x = paddingX + (idx / (chartHistory.length - 1)) * (width - 2 * paddingX);
    const y = height - paddingY - ((p.price - minPrice) / priceRange) * (height - 2 * paddingY);
    return { x, y, price: p.price, time: p.time };
  });

  const linePath = svgPoints.reduce((acc, pt, idx) => {
    return acc + `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
  }, '');

  const areaPath = svgPoints.length 
    ? `${linePath} L ${svgPoints[svgPoints.length - 1].x.toFixed(1)} ${height - paddingY} L ${svgPoints[0].x.toFixed(1)} ${height - paddingY} Z`
    : '';

  // Handle Mouse Hover on SVG
  const handleMouseMove = (e) => {
    if (!svgRef.current || !svgPoints.length) return;
    const rect = svgRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    
    // Scale local cursor relative to SVG width (400px viewBox)
    const scaledX = (mouseX / rect.width) * width;
    
    // Find closest point by X coordinate
    let closestIdx = 0;
    let minDiff = Infinity;
    svgPoints.forEach((pt, idx) => {
      const diff = Math.abs(pt.x - scaledX);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = idx;
      }
    });

    setHoverIndex(closestIdx);
    setMousePos({ 
      x: svgPoints[closestIdx].x, 
      y: svgPoints[closestIdx].y 
    });
  };

  const handleMouseLeave = () => {
    setHoverIndex(null);
  };

  // 24h stats
  const priceChange24h = coin.currentPrice * (coin.symbol === 'SOL' ? -0.048 : 0.038);
  const priceChangePercent = coin.symbol === 'SOL' ? -4.83 : 3.82;
  const isUp = priceChangePercent >= 0;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-sm transition-all duration-300">
      {/* Backdrop trigger for close */}
      <div className="absolute inset-0 -z-10" onClick={onClose} />

      {/* Drawer Panel */}
      <div className="w-full max-w-lg bg-[#161b22] border-l border-[#30363d] h-full shadow-2xl flex flex-col relative animate-in slide-in-from-right duration-300">
        
        {/* Drawer Header */}
        <div className="p-6 border-b border-[#30363d] flex items-center justify-between">
          <div className="flex items-center space-x-3.5">
            <coin.icon />
            <div>
              <div className="flex items-baseline space-x-2">
                <h2 className="text-lg font-extrabold text-white leading-none">{coin.name}</h2>
                <span className="text-xs text-slate-400 font-bold uppercase">{coin.symbol}</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">Live Simulator Feeds</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* Price details & Chart */}
          <div className="bg-[#0d1117] border border-[#30363d] rounded-2xl p-5 shadow-inner">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Current Market Price</p>
                <p className="text-2xl font-black text-white mt-1">
                  ${coin.currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className={`flex items-center space-x-1 text-xs font-bold px-2.5 py-1 rounded-lg border
                ${isUp 
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                  : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}
              >
                {isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                <span>{isUp ? '+' : ''}{priceChangePercent}%</span>
              </div>
            </div>

            {/* Simulated Chart Rendering */}
            <div className="relative mt-2">
              <svg 
                ref={svgRef}
                viewBox={`0 0 ${width} ${height}`} 
                className="w-full h-auto cursor-crosshair overflow-visible select-none"
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
              >
                <defs>
                  <linearGradient id={`grad-${coin.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={coin.color} stopOpacity="0.45" />
                    <stop offset="100%" stopColor={coin.color} stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                
                {/* Horizontal reference grid lines */}
                <line x1="0" y1={paddingY} x2={width} y2={paddingY} stroke="#30363d" strokeDasharray="3,3" strokeWidth="0.5" />
                <line x1="0" y1={height / 2} x2={width} y2={height / 2} stroke="#30363d" strokeDasharray="3,3" strokeWidth="0.5" />
                <line x1="0" y1={height - paddingY} x2={width} y2={height - paddingY} stroke="#30363d" strokeDasharray="3,3" strokeWidth="0.5" />

                {/* Shaded Area */}
                <path d={areaPath} fill={`url(#grad-${coin.id})`} />

                {/* Trend Line */}
                <path d={linePath} stroke={coin.color} strokeWidth="2.5" fill="none" strokeLinecap="round" />

                {/* Hover line and points */}
                {hoverIndex !== null && (
                  <>
                    <line 
                      x1={mousePos.x} 
                      y1={0} 
                      x2={mousePos.x} 
                      y2={height - paddingY} 
                      stroke="#3B82F6" 
                      strokeWidth="1" 
                      strokeDasharray="2,2" 
                    />
                    <circle 
                      cx={mousePos.x} 
                      cy={mousePos.y} 
                      r="5" 
                      fill="#3B82F6" 
                      stroke="white" 
                      strokeWidth="1.5" 
                    />
                  </>
                )}
              </svg>
              
              {/* Tooltip Overlay */}
              {hoverIndex !== null && svgPoints[hoverIndex] && (
                <div 
                  className="absolute bg-slate-900 border border-blue-500/50 rounded-lg p-2 text-[10px] pointer-events-none shadow-xl"
                  style={{
                    left: `${Math.min(75, (svgPoints[hoverIndex].x / width) * 100)}%`,
                    top: '-15px'
                  }}
                >
                  <p className="text-white font-bold">${svgPoints[hoverIndex].price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                  <p className="text-slate-400 mt-0.5">{svgPoints[hoverIndex].time}</p>
                </div>
              )}
            </div>

            {/* Timeframe intervals selection */}
            <div className="flex space-x-1.5 mt-4 border-t border-[#30363d]/50 pt-3 text-xs">
              {['1H', '1D', '1W', '1M'].map(tf => (
                <button
                  key={tf}
                  onClick={() => setActiveTab(tf)}
                  className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer
                    ${tf === activeTab 
                      ? 'bg-[#21262d] text-[#58a6ff]' 
                      : 'text-slate-500 hover:text-slate-300'}`}
                >
                  {tf}
                </button>
              ))}
              <span className="text-[10px] text-slate-500 flex-1 text-right mt-1.5">Interactive Chart: Hover to trace prices</span>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-[#0d1117]/40 border border-[#30363d] rounded-2xl">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">24h High</p>
              <p className="text-sm font-bold text-white mt-1">
                ${(coin.currentPrice * 1.025).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="p-4 bg-[#0d1117]/40 border border-[#30363d] rounded-2xl">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">24h Low</p>
              <p className="text-sm font-bold text-white mt-1">
                ${(coin.currentPrice * 0.965).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="p-4 bg-[#0d1117]/40 border border-[#30363d] rounded-2xl">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Your Holdings</p>
              <p className="text-sm font-bold text-white mt-1">
                {coin.amount.toFixed(4)} {coin.symbol}
              </p>
            </div>
            <div className="p-4 bg-[#0d1117]/40 border border-[#30363d] rounded-2xl">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Holdings Value</p>
              <p className="text-sm font-bold text-[#58a6ff] mt-1">
                ${(coin.amount * coin.currentPrice).toLocaleString(undefined, { minimumFractionDigits: 2 })} USD
              </p>
            </div>
          </div>

          {/* Trading Rationales Timeline */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white border-b border-[#30363d] pb-2 flex items-center space-x-2">
              <Brain size={16} className="text-[#58a6ff]" />
              <span>Decisions & Rationales ({coin.symbol})</span>
            </h3>

            {coinTx.length > 0 ? (
              <div className="relative pl-4 border-l border-[#30363d] space-y-5 py-1">
                {coinTx.map((tx) => {
                  const isBuy = tx.type === 'BUY';
                  return (
                    <div key={tx.id} className="relative text-xs">
                      {/* Timeline dot */}
                      <span className={`absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full border-2 border-[#161b22]
                        ${isBuy ? 'bg-emerald-400' : 'bg-rose-500'}`} 
                      />

                      <div className="flex items-center justify-between text-slate-400">
                        <span className="font-semibold text-slate-300">
                          {isBuy ? 'Bought' : 'Sold'} {tx.amount} {tx.coin}
                        </span>
                        <div className="flex items-center space-x-1.5">
                          <Calendar size={11} />
                          <span>{tx.date}</span>
                        </div>
                      </div>

                      <div className="mt-2 p-3 bg-[#0d1117] border border-[#30363d] rounded-xl space-y-1.5">
                        <div className="flex items-center space-x-2">
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase
                            ${isBuy 
                              ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' 
                              : 'bg-rose-500/10 border border-rose-500/20 text-rose-400'}`}
                          >
                            {tx.type} @ ${tx.price.toLocaleString()}
                          </span>
                          {tx.mentalState && (
                            <span className="px-1.5 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-[#58a6ff] text-[8px] font-bold flex items-center space-x-1">
                              <Brain size={8} />
                              <span>{tx.mentalState}</span>
                            </span>
                          )}
                        </div>
                        <p className="text-slate-300 leading-relaxed text-[11px] italic">
                          "{tx.rationale || 'No rationale logged for this transaction.'}"
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500 border border-dashed border-[#30363d] rounded-xl bg-[#0d1117]/10 text-xs">
                No simulated trades logged for {coin.symbol}.
              </div>
            )}
          </div>
        </div>

        {/* Footer info banner */}
        <div className="p-4 border-t border-[#30363d] bg-[#0d1117] flex items-start space-x-2">
          <Sparkles size={16} className="text-[#58a6ff] mt-0.5 flex-shrink-0" />
          <p className="text-[10px] text-slate-400 leading-relaxed">
            Logging systematic rationales trains your prefrontal cortex to bypass instant gratification, creating resistance against FOMO and FUD panic responses.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CoinDetailDrawer;
