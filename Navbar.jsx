import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  HeartHandshake, 
  Building2, 
  Users, 
  MapPin, 
  Clock, 
  Sparkles, 
  Bell, 
  LogOut, 
  User, 
  Menu, 
  X,
  TrendingUp,
  Leaf
} from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab }) {
  const { currentUser, logout, unreadCount, clearNotifications } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const { notifications } = useAuth();

  const handleRequestPushPermission = async () => {
    if ('Notification' in window) {
      const res = await Notification.requestPermission();
      if (res === 'granted') {
        alert('Browser push notifications enabled! You will be alerted when new surplus food is posted.');
      }
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-emerald-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo & Brand */}
          <div 
            onClick={() => setActiveTab('home')} 
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform">
              <Leaf className="w-5 h-5 text-emerald-100" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-extrabold tracking-tight text-emerald-900 leading-none">
                SHAREBITE
              </span>
              <span className="text-[10px] font-bold tracking-widest text-emerald-600 uppercase mt-0.5">
                Foundation & Relief
              </span>
            </div>
          </div>

          {/* Navigation Items (Desktop) */}
          <div className="hidden md:flex items-center space-x-7">
            <button
              onClick={() => setActiveTab('home')}
              className={`text-sm font-semibold transition-colors pb-1 ${
                activeTab === 'home' 
                  ? 'text-emerald-800 border-b-2 border-emerald-600' 
                  : 'text-slate-600 hover:text-emerald-700'
              }`}
            >
              Home
            </button>

            <button
              onClick={() => {
                const el = document.getElementById('how-it-works-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
                else setActiveTab('home');
              }}
              className="text-sm font-medium text-slate-600 hover:text-emerald-700 transition-colors"
            >
              Our Mission
            </button>

            <button
              onClick={() => {
                const el = document.getElementById('roles-gateway-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
                else setActiveTab('home');
              }}
              className="text-sm font-medium text-slate-600 hover:text-emerald-700 transition-colors"
            >
              Join Network
            </button>

            {currentUser && (
              <>
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`text-sm font-semibold transition-colors ${
                    activeTab === 'dashboard' ? 'text-emerald-800 border-b-2 border-emerald-600' : 'text-slate-600 hover:text-emerald-700'
                  }`}
                >
                  {currentUser.role === 'provider' ? 'Provider Dashboard' : 'NGO Live Radar'}
                </button>

                <button
                  onClick={() => setActiveTab('profile')}
                  className={`text-sm font-medium transition-colors ${
                    activeTab === 'profile' ? 'text-emerald-800 font-semibold' : 'text-slate-600 hover:text-emerald-700'
                  }`}
                >
                  Profile
                </button>
              </>
            )}
          </div>

          {/* User Controls & Quick Switch */}
          <div className="flex items-center space-x-3">
            {/* Notification Bell */}
            {currentUser && (
              <div className="relative">
                <button
                  onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                  className="p-2 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg relative transition-colors"
                  aria-label="View notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {showNotifDropdown && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 z-50">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center space-x-2">
                        <Bell className="w-4 h-4 text-emerald-600" />
                        <h4 className="font-semibold text-sm text-slate-800">Alerts & Notifications</h4>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={clearNotifications}
                          className="text-xs text-emerald-600 hover:underline"
                        >
                          Mark all read
                        </button>
                      </div>
                    </div>

                    <div className="mt-2 max-h-64 overflow-y-auto space-y-2">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-slate-400 py-4 text-center">No notifications yet.</p>
                      ) : (
                        notifications.slice(0, 6).map((notif) => (
                          <div 
                            key={notif.id} 
                            className={`p-2.5 rounded-lg text-xs ${
                              notif.read ? 'bg-slate-50 text-slate-600' : 'bg-emerald-50 text-emerald-900 border border-emerald-100'
                            }`}
                          >
                            <p className="font-semibold mb-0.5">{notif.title}</p>
                            <p className="text-slate-600 leading-relaxed">{notif.message}</p>
                            <span className="text-[10px] text-slate-400 mt-1 block">
                              {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <button
                        onClick={handleRequestPushPermission}
                        className="text-emerald-700 hover:underline font-medium"
                      >
                        🔔 Enable Push Alerts
                      </button>
                      <button 
                        onClick={() => setShowNotifDropdown(false)} 
                        className="text-slate-400 hover:text-slate-600"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Authenticated user pill / Logout */}
            {currentUser ? (
              <div className="flex items-center space-x-2">
                <div 
                  onClick={() => setActiveTab('profile')}
                  className="hidden sm:flex items-center space-x-2 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 rounded-lg cursor-pointer border border-emerald-200 transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold">
                    {currentUser.role === 'provider' ? 'P' : 'N'}
                  </div>
                  <span className="text-xs font-semibold text-emerald-900 max-w-[130px] truncate">
                    {currentUser.name}
                  </span>
                </div>

                <button
                  onClick={logout}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setActiveTab('auth')}
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-800 hover:bg-emerald-900 rounded-full shadow-sm hover:shadow-md transition-all active:scale-95 uppercase tracking-wider"
                >
                  Support Us / Join
                </button>
              </div>
            )}

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-600 hover:text-emerald-600 rounded-lg"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-slate-100 space-y-2">
            <button
              onClick={() => { setActiveTab('home'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 text-sm font-medium rounded-lg hover:bg-slate-50 text-slate-700"
            >
              Home & Mission
            </button>
            {currentUser ? (
              <>
                <button
                  onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); }}
                  className="w-full text-left px-3 py-2 text-sm font-medium rounded-lg hover:bg-slate-50 text-emerald-700 font-semibold"
                >
                  {currentUser.role === 'provider' ? 'Provider Dashboard' : 'NGO Live Feed'}
                </button>
                <button
                  onClick={() => { setActiveTab('profile'); setMobileMenuOpen(false); }}
                  className="w-full text-left px-3 py-2 text-sm font-medium rounded-lg hover:bg-slate-50 text-slate-700"
                >
                  Profile Details ({currentUser.name})
                </button>
                <button
                  onClick={() => { logout(); setMobileMenuOpen(false); }}
                  className="w-full text-left px-3 py-2 text-sm font-medium rounded-lg text-rose-600 hover:bg-rose-50"
                >
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => { setActiveTab('auth'); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-sm font-semibold rounded-lg bg-emerald-600 text-white"
              >
                Sign In / Join
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
