def analyze_risk(trades: list, balance: float) -> dict:
    """
    Analyzes trading risk level based on position sizing and behavior.
    
    Args:
        trades:  List of trade records
        balance: Current USDT balance
    
    Returns:
        dict with risk_level, risk_score, flags
    """
    flags         = []
    risk_score    = 0
    total_invested = 0

    buy_trades = [t for t in trades if t.get('tradeType') == 'BUY']

    # Check overtrading — more than 10 trades per day
    if len(buy_trades) > 10:
        risk_score += 20
        flags.append('OVERTRADING')

    # Check total invested vs balance
    for trade in buy_trades:
        total_invested += (trade.get('buyPrice', 0) * trade.get('quantity', 0))

    total_value = total_invested + balance
    if total_value > 0:
        invested_ratio = (total_invested / total_value) * 100

        # Over 80% of capital invested
        if invested_ratio > 80:
            risk_score += 25
            flags.append('OVER_EXPOSED')
        elif invested_ratio > 60:
            risk_score += 10
            flags.append('HIGH_EXPOSURE')

    # Check for consecutive losses
    sell_trades = [t for t in trades if t.get('tradeType') == 'SELL']
    consecutive_losses = 0
    max_consecutive    = 0

    for trade in sell_trades:
        if (trade.get('profitLoss') or 0) < 0:
            consecutive_losses += 1
            max_consecutive = max(max_consecutive, consecutive_losses)
        else:
            consecutive_losses = 0

    if max_consecutive >= 3:
        risk_score += 20
        flags.append('CONSECUTIVE_LOSSES')

    # Determine risk level
    if risk_score >= 50:
        risk_level = 'Critical'
    elif risk_score >= 30:
        risk_level = 'High'
    elif risk_score >= 15:
        risk_level = 'Medium'
    else:
        risk_level = 'Low'

    return {
        'risk_level':       risk_level,
        'risk_score':       risk_score,
        'flags':            flags,
        'total_invested':   round(total_invested, 2),
        'consecutive_loss': max_consecutive
    }