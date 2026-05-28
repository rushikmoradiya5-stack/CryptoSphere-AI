import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, NavLink } from 'react-router-dom';
import { logout } from '../redux/authSlice';
import { 
  LayoutDashboard, 
  Briefcase, 
  Eye, 
  TrendingUp, 
  User as UserIcon, 
  LogOut, 
  Menu, 
  X,
  Brain,
  History,
  BarChart2,
  Bell
} from 'lucide-react';

/**
 * DashboardLayout Component.
 * Implements a shared sidebar navigation system and top header
 * to wrap all dashboard-related views in a cohesive layout.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - The inner page elements.
 * @param {string} props.title - Current page title.
 */
const DashboardLayout = ({ children, title }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    console.log('[DashboardLayout] Logging out user...');
    dispatch(logout());
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard',     icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Markets',       icon: BarChart2,        path: '/markets'   },
    { name: 'Portfolio',     icon: Briefcase,        path: '/portfolio' },
    { name: 'Trade History', icon: History,          path: '/history'   },
    { name: 'Watchlist',     icon: Eye,              path: '/watchlist' },
    { name: 'Price Alerts',  icon: Bell,             path: '/alerts'    },
    { name: 'Analytics',     icon: TrendingUp,       path: '/analytics' },
    { name: 'Profile',       icon: UserIcon,         path: '/profile'   },
    { name: 'AI Analysis',   icon: Brain,            path: '/ai'        },
  ];

  return (
    <div className="min-h-screen bg-[#0d1117] text-slate-100 flex font-sans">

      {/* 1. MOBILE SIDEBAR BACKDROP */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm md:hidden transition-opacity duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* 2. SIDEBAR CONTAINER */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-[#161b22] border-r border-[#30363d] flex flex-col transform 
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
        md:translate-x-0 transition-transform duration-300 ease-in-out
      `}>

        {/* Sidebar Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-[#30363d]">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-full bg-[#3B82F6] flex items-center justify-center shadow-md shadow-blue-500/20">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="font-bold text-lg tracking-wider text-white">CryptoSphere AI</span>
          </div>
          {/* Close button for mobile */}
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden text-slate-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Sidebar Navigation Links */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => setIsSidebarOpen(false)}
                className={({ isActive }) => `
                  w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                  ${isActive 
                    ? 'bg-[#21262d] border border-[#30363d] text-[#58a6ff] shadow-md' 
                    : 'text-slate-400 hover:bg-[#21262d]/50 hover:text-slate-100 border border-transparent'
                  }
                `}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Footer Account Quick view */}
        <div className="p-4 border-t border-[#30363d] bg-[#0d1117]/50">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-[#58a6ff] font-bold shadow-inner">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'T'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                {user?.name || 'Simulator Trader'}
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                {user?.email || 'trader@cryptosphere.ai'}
              </p>
            </div>
          </div>
        </div>

      </aside>

      {/* 3. MAIN APP LAYOUT */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">

        {/* Top Navbar */}
        <header className="h-16 bg-[#161b22] border-b border-[#30363d] flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center space-x-4">
            {/* Hamburger for mobile */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <Menu size={22} />
            </button>
            <h2 className="text-lg font-semibold text-white">{title}</h2>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-2 bg-[#0d1117] border border-[#30363d] px-3.5 py-1.5 rounded-xl text-xs text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Simulation Live</span>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 text-xs font-medium text-slate-400 hover:text-red-400 bg-[#21262d] hover:bg-red-950/20 border border-[#30363d] hover:border-red-500/30 px-3.5 py-2 rounded-xl transition-all duration-200 cursor-pointer"
            >
              <LogOut size={14} />
              <span className="hidden xs:inline">Sign Out</span>
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>

      </div>
    </div>
  );
};

export default DashboardLayout;