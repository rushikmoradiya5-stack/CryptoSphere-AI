from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
from analyzers.emotion_scorer import calculate_emotion_score
from chatbot.bot import get_ai_response

app = FastAPI(
    title       = 'CryptoSphere AI Psychology Engine',
    description = 'AI-powered trading psychology analyzer',
    version     = '1.0.0'
)

# Allow requests from Node.js backend
app.add_middleware(
    CORSMiddleware,
    allow_origins     = ['*'],
    allow_credentials = True,
    allow_methods     = ['*'],
    allow_headers     = ['*']
)

# ─────────────────────────────────────
# Request Models
# ─────────────────────────────────────

class Trade(BaseModel):
    coinId:            Optional[str]   = None
    coinName:          Optional[str]   = None
    coinSymbol:        Optional[str]   = None
    quantity:          Optional[float] = 0
    buyPrice:          Optional[float] = 0
    sellPrice:         Optional[float] = None
    profitLoss:        Optional[float] = None
    profitLossPercent: Optional[float] = None
    tradeType:         Optional[str]   = None
    status:            Optional[str]   = None
    timestamp:         Optional[str]   = None

class AnalyzeRequest(BaseModel):
    trades:  List[Trade]
    balance: float

class ChatRequest(BaseModel):
    message:      str
    userContext:  dict = {}

# ─────────────────────────────────────
# Routes
# ─────────────────────────────────────

@app.get('/')
def root():
    return {
        'status':  'running',
        'message': '🧠 CryptoSphere AI Psychology Engine'
    }

@app.get('/health')
def health():
    return { 'status': 'healthy' }

@app.post('/analyze')
def analyze_psychology(request: AnalyzeRequest):
    """
    Main psychology analysis endpoint.
    Receives trade history and returns emotion score,
    risk level, and behavioral pattern analysis.
    """
    try:
        trades_list = [trade.dict() for trade in request.trades]
        result      = calculate_emotion_score(trades_list, request.balance)
        return {
            'success': True,
            'data':    result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post('/chat')
async def chat(request: ChatRequest):
    """
    AI chatbot endpoint.
    Returns psychology-aware trading advice.
    """
    try:
        response = await get_ai_response(
            request.message,
            request.userContext
        )
        return {
            'success':  True,
            'response': response
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ─────────────────────────────────────
# Run server
# ─────────────────────────────────────

if __name__ == '__main__':
    uvicorn.run(
        'main:app',
        host    = '0.0.0.0',
        port    = 8001,
        reload  = True
    )