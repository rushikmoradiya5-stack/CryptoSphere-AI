import React from 'react';

/**
 * SplashScreen Component.
 * Plays a cinematic black screen intro animation for CryptoSphere AI.
 * 
 * @param {Object} props
 * @param {boolean} props.isFadingOut - Trigger fade-out class.
 */
const SplashScreen = ({ isFadingOut }) => {
  return (
    <div className={`
      fixed inset-0 z-[9999] bg-[#0a0e14] flex flex-col items-center justify-center transition-all duration-700 ease-in-out
      ${isFadingOut ? 'opacity-0 scale-105 pointer-events-none blur-md' : 'opacity-100 scale-100'}
    `}>
      {/* Sci-fi Scanline background effect */}
      <div className="scanline-effect" />

      {/* Main Centered Brand Container */}
      <div className="flex flex-col items-center space-y-6">
        
        {/* Animated Lightning Icon */}
        <div className="w-20 h-20 rounded-full bg-[#3B82F6] flex items-center justify-center shadow-lg shadow-blue-500/30 animate-pulse-neon">
          <svg className="w-10 h-10 text-white transform -skew-x-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>

        {/* Cinematic Title text */}
        <div className="text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-widest text-white uppercase select-none animate-cinematic-text font-sans">
            CryptoSphere <span className="text-[#3B82F6]">AI</span>
          </h1>
          <p className="text-[10px] sm:text-xs text-slate-500 font-medium tracking-[0.3em] uppercase mt-2 opacity-80 select-none">
            Trading Psychology Engine
          </p>
        </div>

        {/* Sleek Progress Indicator */}
        <div className="w-48 h-1 bg-[#161b22] border border-[#30363d]/30 rounded-full overflow-hidden relative mt-8">
          <div className="h-full bg-gradient-to-r from-blue-500 to-[#58a6ff] rounded-full animate-progress-fill" />
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
