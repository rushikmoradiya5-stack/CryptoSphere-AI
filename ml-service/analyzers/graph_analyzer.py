import pandas as pd

def analyze_trade_patterns(trades: list) -> dict:
    """
    Analyzes trade history using Pandas to detect behavioral patterns.
    Detects: overtrading, revenge trading, loss chasing.
    
    Args:
        trades: List of trade records
    
    Returns:
        dict with patterns detected and score penalty
    """
    if not trades or len(trades) < 2:
        return {
            'patterns':    [],
            'penalty':     0,
            'description': 'Not enough trade data for pattern analysis'
        }

    # Convert to DataFrame
    df = pd.DataFrame(trades)
    df['timestamp'] = pd.to_datetime(df['timestamp'], utc=True, errors='coerce')
    df = df.sort_values('timestamp')

    patterns = []
    penalty  = 0

    # ── Pattern 1: Overtrading ──────────────────────────
    # More than 5 trades in a single day
    if 'timestamp' in df.columns:
        df['date'] = df['timestamp'].dt.date
        trades_per_day = df.groupby('date').size()
        overtrading_days = (trades_per_day > 5).sum()
        if overtrading_days > 0:
            patterns.append({
                'pattern':     'OVERTRADING',
                'description': f'Made 5+ trades on {overtrading_days} day(s)',
                'severity':    'High',
                'penalty':     15
            })
            penalty += 15

    # ── Pattern 2: Revenge Trading ───────────────────────
    # Buy immediately after a loss (within same day)
    sell_df = df[df['tradeType'] == 'SELL'].copy() if 'tradeType' in df.columns else pd.DataFrame()
    buy_df  = df[df['tradeType'] == 'BUY'].copy()  if 'tradeType' in df.columns else pd.DataFrame()

    revenge_count = 0
    if not sell_df.empty and not buy_df.empty and 'profitLoss' in sell_df.columns:
        loss_sells = sell_df[sell_df['profitLoss'] < 0]
        for _, loss in loss_sells.iterrows():
            next_buys = buy_df[buy_df['timestamp'] > loss['timestamp']]
            if not next_buys.empty:
                time_diff = (next_buys.iloc[0]['timestamp'] - loss['timestamp']).total_seconds()
                if time_diff < 3600:  # Within 1 hour
                    revenge_count += 1

    if revenge_count > 0:
        patterns.append({
            'pattern':     'REVENGE_TRADING',
            'description': f'Bought {revenge_count} time(s) within 1 hour of a loss',
            'severity':    'High',
            'penalty':     revenge_count * 10
        })
        penalty += revenge_count * 10

    # ── Pattern 3: Loss Chasing ───────────────────────────
    # Multiple buys of same coin after loss
    loss_chasing = 0
    if 'coinId' in df.columns and 'tradeType' in df.columns:
        for coin in df['coinId'].unique():
            coin_trades = df[df['coinId'] == coin].sort_values('timestamp')
            sell_at_loss = coin_trades[
                (coin_trades['tradeType'] == 'SELL') &
                (coin_trades.get('profitLoss', pd.Series(dtype=float)) < 0)
            ]
            if not sell_at_loss.empty:
                rebuy = coin_trades[
                    (coin_trades['tradeType'] == 'BUY') &
                    (coin_trades['timestamp'] > sell_at_loss.iloc[-1]['timestamp'])
                ]
                if not rebuy.empty:
                    loss_chasing += 1

    if loss_chasing > 0:
        patterns.append({
            'pattern':     'LOSS_CHASING',
            'description': f'Rebuying {loss_chasing} coin(s) after selling at a loss',
            'severity':    'Medium',
            'penalty':     loss_chasing * 8
        })
        penalty += loss_chasing * 8

    return {
        'patterns':    patterns,
        'penalty':     min(penalty, 35),
        'description': f'Detected {len(patterns)} behavioral pattern(s)'
    }