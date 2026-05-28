import { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { analyzeUser, sendChatMessage, addUserMessage } from '../redux/aiSlice';
import { updateProfile } from '../redux/authSlice';
import DashboardLayout from '../components/DashboardLayout';
import {
  Brain,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Shield,
  Zap,
  MessageCircle,
  Send,
  RefreshCw,
  CheckCircle,
  Activity,
  ArrowLeft
} from 'lucide-react';

const AIAnalysis = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { analysis, messages, isLoading, isChatting, error } = useSelector(
    (state) => state.ai
  );
  const { user } = useSelector((state) => state.auth);

  const [chatInput,    setChatInput]    = useState('');
  const [activeTab,    setActiveTab]    = useState('analysis');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleAnalyze = () => {
    dispatch(analyzeUser()).then((action) => {
      if (analyzeUser.fulfilled.match(action)) {
        const score = action.payload?.data?.emotionScore;
        if (score !== undefined) {
          dispatch(updateProfile({ emotionScore: score }));
        }
      }
    });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    dispatch(addUserMessage(chatInput));
    dispatch(sendChatMessage({
      message: chatInput,
      userContext: {
        emotionScore:   analysis?.emotionScore   || user?.emotionScore || 100,
        riskLevel:      analysis?.riskLevel      || 'Low',
        fomoCount:      analysis?.fomoCount      || 0,
        panicSellCount: analysis?.panicSellCount || 0,
        patternFlags:   analysis?.patternFlags   || []
      }
    }));
    setChatInput('');
  };

  const getScoreStyle = (score) => {
    if (score >= 80) return { color: 'text-green-400', bg: 'bg-green-500', border: 'border-green-500/30', badge: 'bg-green-500/10', label: 'Excellent' };
    if (score >= 60) return { color: 'text-yellow-400', bg: 'bg-yellow-500', border: 'border-yellow-500/30', badge: 'bg-yellow-500/10', label: 'Moderate' };
    if (score >= 40) return { color: 'text-orange-400', bg: 'bg-orange-500', border: 'border-orange-500/30', badge: 'bg-orange-500/10', label: 'High Risk' };
    return { color: 'text-red-400', bg: 'bg-red-500', border: 'border-red-500/30', badge: 'bg-red-500/10', label: 'Critical' };
  };

  const getRiskStyle = (level) => {
    const styles = {
      'Low':      'bg-green-500/10 text-green-400 border-green-500/30',
      'Medium':   'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
      'High':     'bg-orange-500/10 text-orange-400 border-orange-500/30',
      'Critical': 'bg-red-500/10 text-red-400 border-red-500/30',
    };
    return styles[level] || styles['Low'];
  };

  const scoreStyle = analysis ? getScoreStyle(analysis.emotionScore) : getScoreStyle(100);

  const quickQuestions = [
    'Why is my emotion score low?',
    'How can I avoid FOMO trading?',
    'What is revenge trading?',
    'How to improve my win rate?',
  ];

  return (
    <DashboardLayout title="AI Analysis">
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">AI Psychology Engine</h1>
            <p className="text-slate-400 text-sm mt-1">
              Analyze your trading behavior and get AI-powered coaching
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleAnalyze}
              disabled={isLoading}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
            >
              {isLoading ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Brain size={16} />
                  Analyze My Trading
                </>
              )}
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

        {/* Error */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 text-sm flex items-center gap-2">
            <AlertTriangle size={16} />
            {error}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 bg-[#161b22] border border-[#30363d] rounded-xl p-1 w-fit">
          {[
            { id: 'analysis', label: 'Analysis',  icon: Activity       },
            { id: 'chatbot',  label: 'AI Chatbot', icon: MessageCircle  },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon size={15} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ANALYSIS TAB */}
        {activeTab === 'analysis' && (
          <div className="space-y-6">

            {/* No analysis state */}
            {!analysis && !isLoading && (
              <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-16 text-center">
                <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mx-auto mb-4">
                  <Brain size={32} className="text-blue-400" />
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">
                  No analysis yet
                </h3>
                <p className="text-slate-400 text-sm max-w-sm mx-auto mb-6">
                  Click the button above to analyze your trading psychology and get personalized AI insights.
                </p>
                <button
                  onClick={handleAnalyze}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl text-sm font-medium transition-colors"
                >
                  Start Analysis
                </button>
              </div>
            )}

            {/* Analysis Results */}
            {analysis && (
              <div className="space-y-6">

                {/* Score Cards Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

                  {/* Emotion Score */}
                  <div className={`bg-[#161b22] border rounded-2xl p-5 ${scoreStyle.border}`}>
                    <div className="flex items-center gap-2 mb-3">
                      <Brain size={16} className={scoreStyle.color} />
                      <p className="text-slate-400 text-xs uppercase tracking-wider">
                        Emotion Score
                      </p>
                    </div>
                    <p className={`text-4xl font-black ${scoreStyle.color}`}>
                      {analysis.emotionScore}
                    </p>
                    <p className="text-slate-500 text-xs mt-1">/ 100</p>
                    <div className="mt-3 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${scoreStyle.bg}`}
                        style={{ width: `${analysis.emotionScore}%` }}
                      />
                    </div>
                  </div>

                  {/* Risk Level */}
                  <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <Shield size={16} className="text-slate-400" />
                      <p className="text-slate-400 text-xs uppercase tracking-wider">
                        Risk Level
                      </p>
                    </div>
                    <span className={`inline-block px-3 py-1.5 rounded-xl text-sm font-bold border ${getRiskStyle(analysis.riskLevel)}`}>
                      {analysis.riskLevel}
                    </span>
                  </div>

                  {/* FOMO Count */}
                  <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <Zap size={16} className="text-orange-400" />
                      <p className="text-slate-400 text-xs uppercase tracking-wider">
                        FOMO Count
                      </p>
                    </div>
                    <p className="text-orange-400 text-4xl font-black">
                      {analysis.fomoCount}
                    </p>
                    <p className="text-slate-500 text-xs mt-1">detected</p>
                  </div>

                  {/* Panic Sells */}
                  <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <TrendingDown size={16} className="text-red-400" />
                      <p className="text-slate-400 text-xs uppercase tracking-wider">
                        Panic Sells
                      </p>
                    </div>
                    <p className="text-red-400 text-4xl font-black">
                      {analysis.panicSellCount}
                    </p>
                    <p className="text-slate-500 text-xs mt-1">detected</p>
                  </div>

                </div>

                {/* AI Suggestion */}
                <div className="bg-gradient-to-r from-blue-600/10 to-transparent border border-blue-500/20 rounded-2xl p-5">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center flex-shrink-0">
                      <Brain size={18} className="text-blue-400" />
                    </div>
                    <div>
                      <p className="text-blue-400 font-semibold text-sm mb-1">
                        AI Recommendation
                      </p>
                      <p className="text-slate-300 text-sm leading-relaxed">
                        {analysis.suggestion}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Pattern Flags */}
                {analysis.patternFlags?.length > 0 && (
                  <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5">
                    <h3 className="text-white font-semibold text-sm mb-3 flex items-center gap-2">
                      <AlertTriangle size={16} className="text-amber-400" />
                      Detected Patterns
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {analysis.patternFlags.map((flag, i) => (
                        <span key={i} className="bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-medium px-3 py-1.5 rounded-full">
                          ⚠️ {flag.replace(/_/g, ' ')}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Pattern Details */}
                {analysis.patterns?.length > 0 && (
                  <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5">
                    <h3 className="text-white font-semibold text-sm mb-4">
                      Pattern Details
                    </h3>
                    <div className="space-y-3">
                      {analysis.patterns.map((pattern, i) => (
                        <div key={i} className="flex items-start gap-3 bg-[#0d1117] rounded-xl p-4">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0 ${
                            pattern.severity === 'High'
                              ? 'bg-red-500/20 text-red-400'
                              : 'bg-yellow-500/20 text-yellow-400'
                          }`}>
                            {pattern.severity}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-medium">
                              {pattern.pattern.replace(/_/g, ' ')}
                            </p>
                            <p className="text-slate-400 text-xs mt-0.5">
                              {pattern.description}
                            </p>
                          </div>
                          <span className="text-red-400 text-xs font-bold flex-shrink-0">
                            -{pattern.penalty} pts
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* All clear */}
                {analysis.patternFlags?.length === 0 && (
                  <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-5 flex items-center gap-3">
                    <CheckCircle size={20} className="text-green-400 flex-shrink-0" />
                    <div>
                      <p className="text-green-400 font-semibold text-sm">
                        No risky patterns detected!
                      </p>
                      <p className="text-slate-400 text-xs mt-0.5">
                        Your trading behavior looks disciplined. Keep it up!
                      </p>
                    </div>
                  </div>
                )}

              </div>
            )}
          </div>
        )}

        {/* CHATBOT TAB */}
        {activeTab === 'chatbot' && (
          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl overflow-hidden">

            {/* Chat header */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#30363d] bg-[#0d1117]">
              <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center">
                <Brain size={18} className="text-blue-400" />
              </div>
              <div>
                <p className="text-white text-sm font-semibold">CryptoSphere AI</p>
                <p className="text-green-400 text-xs flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse inline-block"></span>
                  Online — Psychology Assistant
                </p>
              </div>
            </div>

            {/* Quick Questions */}
            {messages.length === 0 && (
              <div className="px-5 pt-4">
                <p className="text-slate-500 text-xs mb-2">Quick questions:</p>
                <div className="flex flex-wrap gap-2">
                  {quickQuestions.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        dispatch(addUserMessage(q));
                        dispatch(sendChatMessage({
                          message: q,
                          userContext: {
                            emotionScore:   analysis?.emotionScore   || 100,
                            riskLevel:      analysis?.riskLevel      || 'Low',
                            fomoCount:      analysis?.fomoCount      || 0,
                            panicSellCount: analysis?.panicSellCount || 0,
                            patternFlags:   analysis?.patternFlags   || []
                          }
                        }));
                      }}
                      className="text-xs bg-[#0d1117] border border-[#30363d] hover:border-blue-500/40 text-slate-400 hover:text-blue-400 px-3 py-1.5 rounded-lg transition-all"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Messages */}
            <div className="h-80 overflow-y-auto p-5 space-y-4">

              {messages.length === 0 && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                    <Brain size={16} className="text-blue-400" />
                  </div>
                  <div className="bg-[#0d1117] border border-[#30363d] rounded-2xl rounded-tl-none px-4 py-3 max-w-sm">
                    <p className="text-slate-300 text-sm leading-relaxed">
                      Hi! I am your trading psychology assistant. Ask me about your trading behavior, emotional patterns, or how to improve your strategy!
                    </p>
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    msg.role === 'user'
                      ? 'bg-blue-600'
                      : 'bg-purple-500/20 border border-purple-500/30'
                  }`}>
                    {msg.role === 'user'
                      ? <span className="text-white text-xs font-bold">{user?.name?.charAt(0) || 'U'}</span>
                      : <Brain size={15} className="text-purple-400" />
                    }
                  </div>
                  <div className={`rounded-2xl px-4 py-3 max-w-[75%] md:max-w-[70%] ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-none'
                      : 'bg-[#0d1117] border border-[#30363d] text-slate-300 rounded-tl-none'
                  }`}>
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                    <p className="text-xs opacity-40 mt-1">{msg.time}</p>
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isChatting && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
                    <Brain size={15} className="text-purple-400" />
                  </div>
                  <div className="bg-[#0d1117] border border-[#30363d] rounded-2xl rounded-tl-none px-4 py-3">
                    <div className="flex gap-1 items-center">
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={handleSendMessage}
              className="flex gap-3 p-4 border-t border-[#30363d] bg-[#0d1117]"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask about your trading psychology..."
                disabled={isChatting}
                className="flex-1 bg-[#161b22] border border-[#30363d] text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 disabled:opacity-50 transition-colors placeholder-slate-500"
              />
              <button
                type="submit"
                disabled={isChatting || !chatInput.trim()}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white px-4 py-2.5 rounded-xl text-sm transition-colors flex items-center gap-2"
              >
                <Send size={16} />
              </button>
            </form>

          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default AIAnalysis;