from datetime import datetime

def detect_panic_sell(trades: list) -> dict:
    """
    Detects panic selling behavior.
    Panic sell is triggered when user sells quickly at a loss.
    
    Args:
        trades: List of trade records
    
    Returns:
        dict with panic_count, score_penalty, panic_trades
    """
    panic_trades  = []
    panic_count   = 0
    score_penalty = 0

    sell_trades = [t for t in trades if t.get('tradeType') == 'SELL']

    for trade in sell_trades:
        profit_loss = trade.get('profitLoss', 0) or 0

        # Panic sell = sold at a loss
        if profit_loss < 0:
            loss_percent = abs(trade.get('profitLossPercent', 0) or 0)

            # Heavy loss = bigger panic penalty
            if loss_percent > 10:
                panic_count   += 1
                score_penalty += 12
                panic_trades.append({
                    'coinName':    trade.get('coinName'),
                    'profitLoss':  profit_loss,
                    'lossPercent': loss_percent,
                    'timestamp':   trade.get('timestamp'),
                    'type':        'PANIC_SELL_HEAVY'
                })
            elif loss_percent > 5:
                panic_count   += 1
                score_penalty += 8
                panic_trades.append({
                    'coinName':    trade.get('coinName'),
                    'profitLoss':  profit_loss,
                    'lossPercent': loss_percent,
                    'timestamp':   trade.get('timestamp'),
                    'type':        'PANIC_SELL'
                })

    # Chronic panic penalty
    if panic_count >= 3:
        score_penalty += 18

    return {
        'panic_count':   panic_count,
        'score_penalty': min(score_penalty, 45),
        'panic_trades':  panic_trades,
        'flag':          'PANIC_DETECTED' if panic_count > 0 else 'NORMAL'
    }