import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfile } from '../redux/authSlice';
import {
  User,
  Shield,
  Mail,
  Activity,
  Sparkles,
  Heart,
  Flame,
  Brain,
  Lock,
  CheckCircle,
  AlertTriangle,
  TrendingUp
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';

const calculateEmotionScore = (heartRate, sleepHours, greedLevel) => {
  let score = 100;
  if (sleepHours < 7) score -= (7 - sleepHours) * 8;
  if (heartRate > 90) score -= (heartRate - 90) * 1.5;
  if (greedLevel > 5) score -= (greedLevel - 5) * 3;
  return Math.max(10, Math.min(100, Math.round(score)));
};

const getPsychologyLevel = (score) => {
  if (score >= 85) return { label: 'Disciplined Trader',    color: 'text-green-400',  bg: 'bg-green-500/10',  border: 'border-green-500/20'  };
  if (score >= 70) return { label: 'Patient Accumulator',   color: 'text-blue-400',   bg: 'bg-blue-500/10',   border: 'border-blue-500/20'   };
  if (score >= 50) return { label: 'FOMO Susceptible',      color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' };
  return              { label: 'Tilt / Revenge Trader',  color: 'text-red-400',    bg: 'bg-red-500/10',    border: 'border-red-500/20'    };
};

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [name,         setName]         = useState(user?.name || '');
  const [email,        setEmail]        = useState(user?.email || '');
  const [sleepHours,   setSleepHours]   = useState(user?.sleepHours  || 8);
  const [heartRate,    setHeartRate]    = useState(user?.heartRate   || 72);
  const [greedLevel,   setGreedLevel]   = useState(user?.greedLevel  || 3);
  const [stressShield, setStressShield] = useState(user?.stressShield || false);
  const [toastMsg,     setToastMsg]     = useState('');
  const [activeTab,    setActiveTab]    = useState('biometrics');

  const liveScore = calculateEmotionScore(heartRate, sleepHours, greedLevel);
  const liveLevel = getPsychologyLevel(liveScore);

  const handleSave = (e) => {
    e.preventDefault();
    const computedScore = calculateEmotionScore(heartRate, sleepHours, greedLevel);
    const computedLevel = getPsychologyLevel(computedScore);
    dispatch(updateProfile({
      name, email, sleepHours, heartRate, greedLevel,
      stressShield,
      emotionScore:    computedScore,
      psychologyLevel: computedLevel.label
    }));
    setToastMsg('Settings saved successfully!');
    setTimeout(() => setToastMsg(''), 3000);
  };

  return (
    <DashboardLayout title="Profile">
      <div className="space-y-6 relative">

        {/* Toast */}
        {toastMsg && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-[#161b22] border border-green-500/50 text-green-400 px-5 py-3.5 rounded-xl shadow-2xl">
            <CheckCircle size={18} />
            <span className="text-sm font-medium">{toastMsg}</span>
          </div>
        )}

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-white">Profile Settings</h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage your account and calibrate your trading psychology
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

          {/* ── LEFT SIDEBAR ─────────────────────────── */}
          <div className="lg:col-span-1 space-y-4">

            {/* Avatar Card */}
            <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-6 text-center">
              <div className="relative w-20 h-20 rounded-full bg-blue-500/10 border-2 border-blue-500/30 flex items-center justify-center text-3xl font-bold text-blue-400 mx-auto mb-4">
                {name ? name.charAt(0).toUpperCase() : 'T'}
                {stressShield && (
                  <span className="absolute -bottom-1 -right-1 bg-green-500 text-white p-1 rounded-full border-2 border-[#161b22]">
                    <Shield size={12} fill="currentColor" />
                  </span>
                )}
              </div>
              <h2 className="text-white font-bold">{name || 'Trader'}</h2>
              <p className="text-slate-400 text-xs mt-0.5">{email}</p>

              {/* Live Score */}
              <div className={`mt-4 p-3 rounded-xl border ${liveLevel.bg} ${liveLevel.border}`}>
                <p className="text-slate-400 text-xs mb-1">Live Score</p>
                <p className={`text-2xl font-black ${liveLevel.color}`}>{liveScore}</p>
                <p className={`text-xs font-medium mt-0.5 ${liveLevel.color}`}>{liveLevel.label}</p>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-2">
              {[
                { id: 'biometrics', label: 'Biometrics',  icon: Activity },
                { id: 'account',   label: 'Account',      icon: User     },
                { id: 'security',  label: 'Security',     icon: Lock     },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all mb-1 last:mb-0 ${
                      activeTab === tab.id
                        ? 'bg-blue-600/20 text-blue-400 border border-blue-600/30'
                        : 'text-slate-400 hover:text-white hover:bg-[#0d1117]/50'
                    }`}
                  >
                    <Icon size={16} />
                    {tab.label}
                  </button>
                );
              })}
            </div>

          </div>

          {/* ── RIGHT CONTENT ────────────────────────── */}
          <div className="lg:col-span-3">
            <form onSubmit={handleSave} className="space-y-6">

              {/* BIOMETRICS TAB */}
              {activeTab === 'biometrics' && (
                <div className="space-y-6">

                  {/* Info banner */}
                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex items-start gap-3">
                    <Brain size={18} className="text-blue-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-blue-400 text-sm font-medium">Biometric Simulator</p>
                      <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">
                        Adjust these sliders to simulate your current physical and mental state. The AI uses these to calculate your trading psychology score in real time.
                      </p>
                    </div>
                  </div>

                  {/* Sliders Card */}
                  <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-6 space-y-8">

                    {/* Sleep */}
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                            <Activity size={14} className="text-blue-400" />
                          </div>
                          <div>
                            <p className="text-white text-sm font-medium">Sleep Duration</p>
                            <p className="text-slate-500 text-xs">Last 24 hours</p>
                          </div>
                        </div>
                        <span className="text-blue-400 font-bold text-sm bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-lg">
                          {sleepHours}h
                        </span>
                      </div>
                      <input
                        type="range" min="2" max="10" step="0.5"
                        value={sleepHours}
                        onChange={(e) => setSleepHours(parseFloat(e.target.value))}
                        className="w-full h-2 bg-[#0d1117] rounded-lg appearance-none cursor-pointer accent-blue-500"
                      />
                      <div className="flex justify-between text-xs text-slate-600 mt-1">
                        <span>Sleep deprived</span>
                        <span>Well rested</span>
                      </div>
                    </div>

                    {/* Heart Rate */}
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                            <Heart size={14} className="text-red-400" />
                          </div>
                          <div>
                            <p className="text-white text-sm font-medium">Heart Rate</p>
                            <p className="text-slate-500 text-xs">Simulated BPM</p>
                          </div>
                        </div>
                        <span className="text-red-400 font-bold text-sm bg-red-500/10 border border-red-500/20 px-3 py-1 rounded-lg">
                          {heartRate} BPM
                        </span>
                      </div>
                      <input
                        type="range" min="50" max="140" step="1"
                        value={heartRate}
                        onChange={(e) => setHeartRate(parseInt(e.target.value))}
                        className="w-full h-2 bg-[#0d1117] rounded-lg appearance-none cursor-pointer accent-red-500"
                      />
                      <div className="flex justify-between text-xs text-slate-600 mt-1">
                        <span>Calm & resting</span>
                        <span>Panic & excited</span>
                      </div>
                    </div>

                    {/* Greed Level */}
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                            <Flame size={14} className="text-amber-400" />
                          </div>
                          <div>
                            <p className="text-white text-sm font-medium">FOMO / Greed Index</p>
                            <p className="text-slate-500 text-xs">Cognitive greed level</p>
                          </div>
                        </div>
                        <span className="text-amber-400 font-bold text-sm bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-lg">
                          {greedLevel} / 10
                        </span>
                      </div>
                      <input
                        type="range" min="1" max="10" step="1"
                        value={greedLevel}
                        onChange={(e) => setGreedLevel(parseInt(e.target.value))}
                        className="w-full h-2 bg-[#0d1117] rounded-lg appearance-none cursor-pointer accent-amber-500"
                      />
                      <div className="flex justify-between text-xs text-slate-600 mt-1">
                        <span>Systematic</span>
                        <span>FOMO / Revenge</span>
                      </div>
                    </div>

                  </div>

                  {/* Stress Shield */}
                  <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center flex-shrink-0">
                          <Shield size={18} className="text-green-400" />
                        </div>
                        <div>
                          <p className="text-white text-sm font-semibold">Stress Shield</p>
                          <p className="text-slate-400 text-xs mt-0.5 leading-relaxed max-w-sm">
                            Blocks trading actions when your emotion score drops below 60. Protects you from emotional decisions.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStressShield(prev => !prev)}
                        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                          stressShield ? 'bg-green-500' : 'bg-slate-700'
                        }`}
                      >
                        <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                          stressShield ? 'translate-x-5' : 'translate-x-0'
                        }`} />
                      </button>
                    </div>
                  </div>

                </div>
              )}

              {/* ACCOUNT TAB */}
              {activeTab === 'account' && (
                <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-6 space-y-5">
                  <h3 className="text-white font-semibold flex items-center gap-2">
                    <User size={16} className="text-slate-400" />
                    Account Details
                  </h3>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 bg-[#0d1117] border border-[#30363d] rounded-xl text-white text-sm focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-[#0d1117] border border-[#30363d] rounded-xl text-white text-sm focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Account Stats */}
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="bg-[#0d1117] rounded-xl p-4 border border-[#30363d]">
                      <p className="text-slate-400 text-xs mb-1">Starting Balance</p>
                      <p className="text-white font-bold">$10,000 USDT</p>
                    </div>
                    <div className="bg-[#0d1117] rounded-xl p-4 border border-[#30363d]">
                      <p className="text-slate-400 text-xs mb-1">Account Type</p>
                      <p className="text-blue-400 font-bold">Simulator</p>
                    </div>
                  </div>
                </div>
              )}

              {/* SECURITY TAB */}
              {activeTab === 'security' && (
                <div className="space-y-4">

                  <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-6">
                    <h3 className="text-white font-semibold flex items-center gap-2 mb-4">
                      <Lock size={16} className="text-slate-400" />
                      Security Settings
                    </h3>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-[#0d1117] rounded-xl border border-[#30363d]">
                        <div className="flex items-center gap-3">
                          <CheckCircle size={16} className="text-green-400" />
                          <div>
                            <p className="text-white text-sm">Password Protected</p>
                            <p className="text-slate-500 text-xs">Account is secure</p>
                          </div>
                        </div>
                        <span className="text-green-400 text-xs font-medium bg-green-500/10 px-2 py-1 rounded-lg">
                          Active
                        </span>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-[#0d1117] rounded-xl border border-[#30363d]">
                        <div className="flex items-center gap-3">
                          <Shield size={16} className={stressShield ? 'text-green-400' : 'text-slate-400'} />
                          <div>
                            <p className="text-white text-sm">Stress Shield</p>
                            <p className="text-slate-500 text-xs">Emotional trading protection</p>
                          </div>
                        </div>
                        <span className={`text-xs font-medium px-2 py-1 rounded-lg ${
                          stressShield
                            ? 'text-green-400 bg-green-500/10'
                            : 'text-slate-400 bg-slate-500/10'
                        }`}>
                          {stressShield ? 'Active' : 'Inactive'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-[#0d1117] rounded-xl border border-[#30363d]">
                        <div className="flex items-center gap-3">
                          <AlertTriangle size={16} className="text-amber-400" />
                          <div>
                            <p className="text-white text-sm">Risk Alerts</p>
                            <p className="text-slate-500 text-xs">FOMO & panic notifications</p>
                          </div>
                        </div>
                        <span className="text-amber-400 text-xs font-medium bg-amber-500/10 px-2 py-1 rounded-lg">
                          Enabled
                        </span>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* Save Button */}
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors flex items-center gap-2"
                >
                  <Sparkles size={16} />
                  Save Settings
                </button>
              </div>

            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;