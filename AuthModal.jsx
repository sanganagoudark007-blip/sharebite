import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Building2, 
  HeartHandshake, 
  MapPin, 
  Phone, 
  Mail, 
  Lock, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft,
  Navigation,
  KeyRound,
  Eye,
  EyeOff
} from 'lucide-react';

export default function AuthModal({ initialRole = 'provider', onBack }) {
  const { login, signup } = useAuth();
  
  // Tabs: 'login' | 'signup' | 'forgot'
  const [mode, setMode] = useState('signup');
  const [role, setRole] = useState(initialRole); // 'provider' or 'ngo'
  const [showPassword, setShowPassword] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    address: '',
    area: '',
    lat: 12.9716, // Default Bangalore center coordinates
    lng: 77.5946
  });

  // Status / Feedback
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  // Password strength checker
  const getPasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: 'None', color: 'bg-slate-200' };
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score <= 2) return { score: 1, label: 'Weak', color: 'bg-rose-500' };
    if (score <= 3) return { score: 2, label: 'Moderate', color: 'bg-amber-500' };
    return { score: 3, label: 'Strong', color: 'bg-emerald-500' };
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  // Browser Geolocation Detection
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setInfoMsg('Detecting your GPS location...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData(prev => ({
          ...prev,
          lat: Math.round(position.coords.latitude * 10000) / 10000,
          lng: Math.round(position.coords.longitude * 10000) / 10000
        }));
        setInfoMsg(`GPS Coordinates detected: ${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`);
        setTimeout(() => setInfoMsg(''), 4000);
      },
      (err) => {
        setError(`Unable to retrieve location (${err.message}). Using manual coordinates.`);
      },
      { timeout: 8000 }
    );
  };

  // Form Validation
  const validateForm = () => {
    if (mode === 'forgot') {
      if (!formData.email || !/^\S+@\S+\.\S+$/.test(formData.email)) {
        setError('Please provide a valid registered email address.');
        return false;
      }
      return true;
    }

    if (!formData.email || !/^\S+@\S+\.\S+$/.test(formData.email)) {
      setError('Please provide a valid email address (e.g. name@domain.com).');
      return false;
    }

    if (mode === 'signup') {
      if (!formData.name.trim()) {
        setError(role === 'provider' ? 'Please enter your Hotel/Mess/Hostel name.' : 'Please enter your NGO name.');
        return false;
      }
      if (!formData.phone || !/^\d{10}$/.test(formData.phone.replace(/[\s-]/g, ''))) {
        setError('Please enter a valid 10-digit mobile phone number.');
        return false;
      }
      if (role === 'provider' && !formData.address.trim()) {
        setError('Please provide your kitchen/hostel address for food pickup.');
        return false;
      }
      if (role === 'ngo' && !formData.area.trim()) {
        setError('Please specify your NGO operational coverage area/locality.');
        return false;
      }
      if (!formData.password || formData.password.length < 6) {
        setError('Password must contain at least 6 characters.');
        return false;
      }
    } else {
      if (!formData.password) {
        setError('Password is required.');
        return false;
      }
    }
    return true;
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) return;

    if (mode === 'forgot') {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        setInfoMsg(`A password reset link has been dispatched to ${formData.email}.`);
      }, 700);
      return;
    }

    // Process actual Login / Signup directly
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(formData.email, formData.password, role);
      } else {
        await signup({
          ...formData,
          phone: formData.phone.replace(/[\s-]/g, ''),
          role
        });
      }
    } catch (err) {
      setError(err.message || 'Operation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const strength = getPasswordStrength(formData.password);

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        
        {/* Header with back button & Role Switcher */}
        <div className="p-6 pb-4 bg-gradient-to-b from-slate-50 to-white border-b border-slate-100">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="flex items-center space-x-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Overview</span>
            </button>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
              {mode === 'signup' ? 'New Registration' : mode === 'login' ? 'Existing Account' : 'Password Reset'}
            </span>
          </div>

          {/* Role Selection Segmented Control */}
          <div className="mt-5 grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => { setRole('provider'); setError(''); }}
              className={`flex items-center justify-center space-x-2 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                role === 'provider' 
                  ? 'bg-white text-emerald-800 shadow-sm' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-4 h-4 text-emerald-600" />
              <span>Food Provider</span>
            </button>

            <button
              type="button"
              onClick={() => { setRole('ngo'); setError(''); }}
              className={`flex items-center justify-center space-x-2 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                role === 'ngo' 
                  ? 'bg-white text-teal-800 shadow-sm' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <HeartHandshake className="w-4 h-4 text-teal-600" />
              <span>NGO / Collector</span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8">
          
          {/* Title based on role */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900">
              {role === 'provider' 
                ? (mode === 'signup' ? 'Register Food Provider' : 'Food Provider Login')
                : (mode === 'signup' ? 'Register NGO Partner' : 'NGO Partner Login')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {role === 'provider' 
                ? 'Hostels, college messes, wedding halls, caterers & restaurants'
                : 'Verified charity trusts, hunger relief centers & food rescue teams'}
            </p>
          </div>

          {/* Quick Demo Pre-fill helper */}
          <div className="mb-6 p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl flex items-center justify-between text-xs">
            <span className="text-emerald-900 font-medium">Test credentials available:</span>
            <button
              type="button"
              onClick={() => {
                if (role === 'provider') {
                  setFormData(prev => ({
                    ...prev,
                    email: 'mess@greenleaf.org',
                    password: 'password123'
                  }));
                } else {
                  setFormData(prev => ({
                    ...prev,
                    email: 'contact@robinhoodtrust.org',
                    password: 'password123'
                  }));
                }
                setMode('login');
                setError('');
              }}
              className="px-2.5 py-1 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition-colors shadow-xs"
            >
              Autofill Sample Account
            </button>
          </div>

          {/* Error & Info Alerts */}
          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start space-x-2 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {infoMsg && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start space-x-2 text-xs text-emerald-800">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-600" />
              <span>{infoMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Sign up Name field */}
              {mode === 'signup' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {role === 'provider' ? 'Hotel / Hostel / Mess Name *' : 'Registered NGO Name *'}
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder={role === 'provider' ? 'e.g. Royal Boys Hostel & Mess' : 'e.g. Robin Hood Food Relief'}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-emerald-500 focus:outline-emerald-500"
                    />
                  </div>
                </div>
              )}

              {/* Email field */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="name@organization.org"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-emerald-500 focus:outline-emerald-500"
                  />
                </div>
              </div>

              {/* Phone number field (signup) */}
              {mode === 'signup' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    10-Digit Mobile Number (For Call & SMS) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-xs font-bold text-slate-400">+91</span>
                    <input
                      type="tel"
                      name="phone"
                      maxLength={10}
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="9876543210"
                      className="w-full pl-12 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-emerald-500 focus:outline-emerald-500"
                    />
                  </div>
                </div>
              )}

              {/* Address / Area & Geolocation (signup) */}
              {mode === 'signup' && (
                <div className="space-y-3 p-3.5 bg-slate-50/80 rounded-2xl border border-slate-100">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700">
                      {role === 'provider' ? 'Kitchen / Pickup Address *' : 'Service / Locality Coverage *'}
                    </label>
                    <button
                      type="button"
                      onClick={handleDetectLocation}
                      className="inline-flex items-center space-x-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 bg-white px-2 py-1 rounded-lg border border-emerald-200 shadow-2xs hover:bg-emerald-50"
                    >
                      <Navigation className="w-3 h-3 text-emerald-600" />
                      <span>Use current location</span>
                    </button>
                  </div>

                  {role === 'provider' ? (
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="e.g. Door 14, 2nd Main Road, Near IT Park, Indiranagar"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs focus:outline-emerald-500"
                    />
                  ) : (
                    <input
                      type="text"
                      name="area"
                      value={formData.area}
                      onChange={handleInputChange}
                      placeholder="e.g. Indiranagar, Koramangala & Central Zone"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs focus:outline-emerald-500"
                    />
                  )}

                  {/* Geolocation Coordinate details */}
                  <div className="flex items-center space-x-2 text-[11px] text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span>Coordinates: <strong>Lat:</strong> {formData.lat}, <strong>Lng:</strong> {formData.lng}</span>
                  </div>
                </div>
              )}

              {/* Password field */}
              {mode !== 'forgot' && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">Password *</label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => { setMode('forgot'); setError(''); }}
                        className="text-[11px] text-emerald-600 hover:underline font-medium"
                      >
                        Forgot Password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-emerald-500 focus:outline-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Password Strength Indicator for Sign up */}
                  {mode === 'signup' && formData.password && (
                    <div className="mt-2 space-y-1">
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
                        <div 
                          className={`h-full ${strength.color} transition-all`} 
                          style={{ width: `${(strength.score / 3) * 100}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-500">
                        <span>Strength: {strength.label}</span>
                        <span>Min 6 characters (Letters + numbers)</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 active:scale-[0.99] transition-all disabled:opacity-60"
              >
                {loading ? 'Processing...' : (
                  mode === 'signup' ? 'Create Account' : mode === 'login' ? 'Sign In' : 'Send Reset Link'
                )}
              </button>

              {/* Mode Toggle Switcher */}
              <div className="pt-3 text-center text-xs text-slate-500 border-t border-slate-100">
                {mode === 'signup' ? (
                  <p>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => { setMode('login'); setError(''); }}
                      className="font-bold text-emerald-700 hover:underline"
                    >
                      Sign In here
                    </button>
                  </p>
                ) : (
                  <p>
                    Don't have an account yet?{' '}
                    <button
                      type="button"
                      onClick={() => { setMode('signup'); setError(''); }}
                      className="font-bold text-emerald-700 hover:underline"
                    >
                      Create account
                    </button>
                  </p>
                )}
              </div>

            </form>

        </div>
      </div>
    </div>
  );
}
