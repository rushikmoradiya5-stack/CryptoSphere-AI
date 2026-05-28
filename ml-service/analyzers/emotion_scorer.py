from .fomo_detector   import detect_fomo
from .panic_detector  import detect_panic_sell
from .risk_profiler   import analyze_risk
from .graph_analyzer  import analyze_trade_patterns

def calculate_emotion_score(trades: list, balance: float) -> dict:
    """
    Master scorer — combines all analyzers to produce
    a final emotion score (0-100), risk level, and suggestion.
    
    Args:
        trades:  List of all user trades
        balance: Current USDT balance
    
    Returns:
        Complete psychology analysis dict
    """
    # Run all analyzers
    fomo_result    = detect_fomo(trades)
    panic_result   = detect_panic_sell(trades)
    risk_result    = analyze_risk(trades, balance)
    pattern_result = analyze_trade_patterns(trades)

    # Start with base score of 100
    base_score = 100

    # Apply penalties
    total_penalty = (
        fomo_result['score_penalty']    +
        panic_result['score_penalty']   +
        risk_result['risk_score']       +
        pattern_result['penalty']
    )

    # Cap penalty at 90 so score never goes below 10
    total_penalty = min(total_penalty, 90)
    final_score   = max(10, base_score - total_penalty)

    # Determine risk level from score
    if final_score >= 80:
        risk_level  = 'Low'
        suggestion  = 'Excellent trading discipline! Keep following your strategy and avoid impulsive decisions.'
    elif final_score >= 60:
        risk_level  = 'Medium'
        suggestion  = 'Good progress but watch for emotional triggers. Consider reducing position sizes by 20%.'
    elif final_score >= 40:
        risk_level  = 'High'
        suggestion  = 'Multiple risky patterns detected. Pause new trades and review your recent decisions.'
    else:
        risk_level  = 'Critical'
        suggestion  = 'Critical emotional trading detected. Stop trading immediately and take a break.'

    # Collect all pattern flags
    all_flags = []
    if fomo_result['flag']  != 'NORMAL': all_flags.append(fomo_result['flag'])
    if panic_result['flag'] != 'NORMAL': all_flags.append(panic_result['flag'])
    all_flags.extend(risk_result['flags'])
    all_flags.extend([p['pattern'] for p in pattern_result['patterns']])

    return {
        'emotionScore':    final_score,
        'riskLevel':       risk_level,
        'suggestion':      suggestion,
        'fomoCount':       fomo_result['fomo_count'],
        'panicSellCount':  panic_result['panic_count'],
        'patternFlags':    list(set(all_flags)),
        'patterns':        pattern_result['patterns'],
        'details': {
            'fomo':    fomo_result,
            'panic':   panic_result,
            'risk':    risk_result,
            'pattern': pattern_result
        }
    }