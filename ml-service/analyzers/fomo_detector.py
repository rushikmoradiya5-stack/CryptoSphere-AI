from datetime import datetime, timedelta

def detect_fomo(trades: list) -> dict:
    """
    Detects FOMO trading behavior.
    FOMO is triggered when user buys rapidly after price spikes.
    
    Args:
        trades: List of trade records
    
    Returns:
        dict with fomo_count, fomo_score_penalty, fomo_trades
    """
    fomo_trades   = []
    fomo_count    = 0
    score_penalty = 0

    buy_trades = []
    for t in trades:
        if t.get('tradeType') == 'BUY':
            ts = t.get('timestamp')
            if ts:
                try:
                    ts_str = str(ts).replace('Z', '+00:00')
                    t_time = datetime.fromisoformat(ts_str)
                    buy_trades.append((t, t_time))
                except (ValueError, TypeError):
                    continue

    for i, (trade, trade_time) in enumerate(buy_trades):
        # Check if multiple buys happened within 30 minutes
        recent_buys = [
            t for t, t_time in buy_trades
            if t != trade and
            abs((t_time - trade_time).total_seconds()) < 1800  # 30 minutes
        ]

        if len(recent_buys) >= 2:
            fomo_count += 1
            score_penalty += 8
            fomo_trades.append({
                'coinName':  trade.get('coinName'),
                'buyPrice':  trade.get('buyPrice'),
                'timestamp': trade.get('timestamp'),
                'type':      'RAPID_BUY'
            })

    # Serial FOMO penalty — more than 3 FOMO trades
    if fomo_count >= 3:
        score_penalty += 15

    return {
        'fomo_count':    fomo_count,
        'score_penalty': min(score_penalty, 40),
        'fomo_trades':   fomo_trades,
        'flag':          'FOMO_DETECTED' if fomo_count > 0 else 'NORMAL'
    }