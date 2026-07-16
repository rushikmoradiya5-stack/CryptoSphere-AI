import os
from pathlib import Path
from dotenv import load_dotenv

# Load .env from the ml-service directory (works regardless of launch directory)
_env_path = Path(__file__).parent.parent / '.env'
load_dotenv(dotenv_path=_env_path)


async def get_ai_response(message: str, user_context: dict) -> str:
    """
    Gets AI chatbot response using Google Gemini API.
    
    Args:
        message:      User's message
        user_context: User's trading stats for context
    
    Returns:
        AI response string
    """
    try:
        from google import genai
        from google.genai import types

        api_key = os.getenv('GEMINI_API_KEY')
        if not api_key:
            raise ValueError("GEMINI_API_KEY is not set in environment")

        client = genai.Client(api_key=api_key)

        # Build context for AI
        context = f"""
You are CryptoSphere AI — a trading psychology assistant.
You help traders understand their emotional biases and improve their decisions.

Current user stats:
- Emotion Score: {user_context.get('emotionScore', 100)}/100
- Risk Level: {user_context.get('riskLevel', 'Low')}
- FOMO Count: {user_context.get('fomoCount', 0)}
- Panic Sell Count: {user_context.get('panicSellCount', 0)}
- Pattern Flags: {', '.join(user_context.get('patternFlags', [])) or 'None'}

Be concise, supportive, and psychology-focused.
Give practical advice based on the user's actual trading behavior.
Keep responses under 150 words.
        """

        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=message,
            config=types.GenerateContentConfig(
                system_instruction=context,
                max_output_tokens=300
            )
        )

        return response.text

    except Exception as e:
        print(f'[Chatbot Error]: {e}')
        return get_fallback_response(message, user_context)


def get_fallback_response(message: str, user_context: dict) -> str:
    """
    Returns a smart, context-aware fallback response based on the user's query
    and their trading psychology stats when the AI API is unavailable.
    """
    score = user_context.get('emotionScore', 100)
    risk = user_context.get('riskLevel', 'Low')
    fomo = user_context.get('fomoCount', 0)
    panic = user_context.get('panicSellCount', 0)
    flags = user_context.get('patternFlags', [])
    
    # Safely handle potential None values
    if score is None:
        score = 100
    if risk is None:
        risk = 'Low'
    if fomo is None:
        fomo = 0
    if panic is None:
        panic = 0
    if flags is None:
        flags = []
        
    query = message.lower()
    
    # 1. Greetings
    if any(k in query for k in ['hi', 'hello', 'hey', 'greetings', 'who are you']):
        return (
            f"Hello! I am CryptoSphere AI, your trading psychology coach. "
            f"Currently, your Emotion Score is {score}/100 with a {risk} risk level. "
            f"How can I help you analyze your trading mindset today?"
        )
        
    # 2. Score / Emotion / Psychology inquiries
    elif any(k in query for k in ['score', 'emotion', 'psychology', 'status', 'why is my']):
        if score >= 80:
            return (
                f"Your Emotion Score is excellent at {score}/100! This indicates disciplined trading, "
                f"orderly execution, and low exposure to panic or FOMO. Keep maintaining this solid mindset."
            )
        elif score >= 60:
            return (
                f"Your Emotion Score is moderate ({score}/100). You are executing relatively well, "
                f"but stay alert for emotional triggers. Stick to your risk plan and avoid sizing up too quickly."
            )
        elif score >= 40:
            return (
                f"Your Emotion Score is currently {score}/100 ({risk} risk). I detect some behavioral patterns "
                f"like FOMO or rapid trading. It would be wise to take a short break to clear your head before placing new orders."
            )
        else:
            return (
                f"Your Emotion Score is critically low ({score}/100). This indicates highly emotional trading "
                f"or heavy consecutive losses. Please stop trading immediately, take a walk, and review your strategy "
                f"with a clear, rational mindset. Protecting your capital is priority #1."
            )
            
    # 3. FOMO inquiries
    elif any(k in query for k in ['fomo', 'impulsive', 'chase', 'chasing', 'fomo count']):
        if fomo > 0:
            return (
                f"I have detected {fomo} instance(s) of FOMO/rapid buying in your trade history. "
                f"FOMO (Fear Of Missing Out) occurs when you chase green candles. To counter this, "
                f"always wait for retests of support levels and set predefined entry criteria before the market moves."
            )
        else:
            return (
                "Great news: I haven't detected any FOMO patterns (chasing pumps or rapid buying) in your recent trades! "
                "Keep executing based on pre-planned setups rather than chasing momentum."
            )

    # 4. Panic Selling / Losses inquiries
    elif any(k in query for k in ['panic', 'sell', 'loss', 'losses', 'red', 'selling']):
        if panic > 0:
            return (
                f"I've flagged {panic} panic sell(s) in your history. Selling at the absolute bottom of a dip "
                f"due to fear is a classic panic-sell response. To prevent this, define your maximum stop-loss "
                f"*before* entering a trade, and trust your risk management plan."
            )
        else:
            return (
                "No panic-selling patterns have been detected in your recent trades. "
                "You seem to be exiting trades in an orderly fashion. Keep keeping your emotions in check!"
            )
            
    # 5. Stress Shield inquiries
    elif any(k in query for k in ['shield', 'stress shield', 'protection']):
        return (
            "The Stress Shield is designed to block you from trading when your Emotion Score drops below 60. "
            "This acts as an algorithmic circuit breaker to protect you from 'tilting' or revenge trading. "
            "You can enable or disable it anytime on your Profile page."
        )

    # 6. Win rate / Strategy / How to improve
    elif any(k in query for k in ['improve', 'how to', 'strategy', 'help', 'tips', 'win rate', 'winrate']):
        return (
            f"With your current score of {score}/100 and {risk} risk, here is my suggestion: "
            f"1. Keep a detailed trade log. 2. Limit your trades to a maximum of 3-5 per day. "
            f"3. Never invest more than 5% of your total balance into a single trade. "
            f"4. If you hit 2 losses in a row, close the app for the day."
        )
        
    # 7. Fallback when no keyword matches (contextual based on score)
    else:
        if score >= 80:
            return (
                f"Your Emotion Score is a disciplined {score}/100. Feel free to ask me about specific concepts "
                f"like FOMO, panic selling, consecutive losses, or how to optimize your position sizing."
            )
        elif score >= 60:
            return (
                f"You are currently at {score}/100. I recommend looking at your entry strategies. "
                f"Are you wait-listed for key support zones, or entering on market orders out of impatience?"
            )
        elif score >= 40:
            return (
                f"Your Emotion Score is {score}/100. Ask me about 'FOMO' or 'consecutive losses' to see "
                f"what might be pulling your score down, or ask how the Stress Shield can protect your balance."
            )
        else:
            return (
                f"Since your score is critically low ({score}/100), my primary advice is to pause trading. "
                f"Ask me about 'revenge trading', 'panic selling', or 'FOMO' to understand how to recover "
                f"from a drawdown without letting emotions take over."
            )