import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import HomeView from './components/HomeView';
import AuthModal from './components/AuthModal';
import ProviderDashboard from './components/ProviderDashboard';
import NgoDashboard from './components/NgoDashboard';
import ProfileView from './components/ProfileView';

function AppContent() {
  const { currentUser, loading } = useAuth();
  
  // Navigation: 'home' | 'auth' | 'dashboard' | 'profile'
  const [activeTab, setActiveTab] = useState('home');
  const [selectedAuthRole, setSelectedAuthRole] = useState('provider');

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-slate-600">Loading ShareBite Network...</p>
        </div>
      </div>
    );
  }

  const handleSelectRoleFromLanding = (role) => {
    if (currentUser) {
      setActiveTab('dashboard');
    } else {
      setSelectedAuthRole(role);
      setActiveTab('auth');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
      />

      {/* Main Dynamic View Area */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <HomeView
            onSelectRole={handleSelectRoleFromLanding}
            onGoToDashboard={() => setActiveTab('dashboard')}
          />
        )}

        {activeTab === 'auth' && (
          <AuthModal
            initialRole={selectedAuthRole}
            onBack={() => setActiveTab('home')}
          />
        )}

        {/* Role Protected Dashboard */}
        {activeTab === 'dashboard' && (
          currentUser ? (
            currentUser.role === 'provider' ? (
              <ProviderDashboard />
            ) : (
              <NgoDashboard />
            )
          ) : (
            <AuthModal
              initialRole={selectedAuthRole}
              onBack={() => setActiveTab('home')}
            />
          )
        )}

        {/* Profile View */}
        {activeTab === 'profile' && (
          currentUser ? (
            <ProfileView />
          ) : (
            <AuthModal
              initialRole={selectedAuthRole}
              onBack={() => setActiveTab('home')}
            />
          )
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-10 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center space-x-2">
            <span className="text-emerald-400 font-bold text-base">🌱 ShareBite</span>
            <span>— Food Waste Reduction & Shelter Relief Platform</span>
          </div>
          <div className="flex items-center space-x-6 text-slate-400">
            <span>Verified Hostels & Messes</span>
            <span>•</span>
            <span>Live Proximity Routing</span>
            <span>•</span>
            <span>Zero Food Wastage</span>
          </div>
          <div className="text-slate-500">
            © {new Date().getFullYear()} ShareBite Initiative. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
