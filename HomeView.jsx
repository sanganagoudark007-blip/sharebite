import React, { useState } from 'react';
import { 
  Building2, 
  HeartHandshake, 
  MapPin, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  TrendingUp, 
  Clock, 
  UtensilsCrossed,
  Play,
  Heart,
  ChevronDown
} from 'lucide-react';

export default function HomeView({ onSelectRole, onGoToDashboard }) {
  return (
    <div className="space-y-16 pb-20">
      
      {/* Editorial NGO Foundation Style Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-slate-900 min-h-[500px] sm:min-h-[560px] flex items-center justify-center text-center">
          
          {/* Authentic humanitarian background imagery */}
          <img 
            src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=1800&auto=format&fit=crop" 
            alt="Children and community smiling" 
            className="absolute inset-0 w-full h-full object-cover object-center scale-105"
          />

          {/* Cinematic dark emerald gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-slate-900/30" />

          {/* Central Hero Content */}
          <div className="relative z-10 max-w-4xl mx-auto px-6 py-14 space-y-6 text-white">
            
            {/* Pill Header */}
            <div className="inline-flex items-center space-x-2 border-b-2 border-emerald-400 pb-1 text-xs font-bold tracking-widest text-emerald-300 uppercase">
              <span>Who We Are</span>
            </div>

            {/* Core Values Tagline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight drop-shadow-md">
              <span className="text-white">Kindness, Hope, Innovation,</span> <br />
              <span className="text-emerald-300">Empowerment, Dignity & Empathy</span>
            </h1>

            {/* Mission Subtitle */}
            <div className="pt-2">
              <span className="text-xs uppercase tracking-widest text-slate-300 font-semibold block mb-1">
                We Are
              </span>
              <span className="text-3xl sm:text-4xl font-black tracking-tight text-emerald-400 drop-shadow-lg">
                ShareBite Foundation
              </span>
            </div>

            <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-200 leading-relaxed font-normal drop-shadow">
              Connecting surplus daily meals from colleges, hostels, and hotels with local hunger relief charities in real time.
            </p>

            {/* Hero Quick Scroll / Explore CTA */}
            <div className="pt-4 flex items-center justify-center gap-4">
              <button
                onClick={() => {
                  const el = document.getElementById('roles-gateway-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg hover:shadow-emerald-500/30 transition-all flex items-center space-x-2"
              >
                <span>Get Involved Now</span>
                <ChevronDown className="w-4 h-4 animate-bounce" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Two Roles Gateway: Food Provider vs NGO */}
      <section id="roles-gateway-section" className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-8">
        <div>
          <span className="text-emerald-700 font-bold text-xs uppercase tracking-widest">Join The Movement</span>
          <h2 className="text-3xl font-extrabold text-slate-900 mt-1">Choose How You Want To Participate</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2 max-w-xl mx-auto">
            Whether you run a kitchen with leftover food batches or operate a shelter serving meals, ShareBite makes coordination instantaneous.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto text-left">
          
          {/* OPTION A: Food Provider */}
          <div 
            onClick={() => onSelectRole('provider')}
            className="group relative bg-white p-8 rounded-3xl border-2 border-emerald-100 hover:border-emerald-600 shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
          >
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 group-hover:bg-emerald-700 text-emerald-800 group-hover:text-white flex items-center justify-center transition-colors mb-5 shadow-xs">
              <Building2 className="w-7 h-7" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Option A</span>
              <span className="text-xs font-semibold bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full border border-emerald-200">Give Food</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 mt-3 group-hover:text-emerald-800 transition-colors">
              I'm a Food Provider
            </h3>
            <p className="text-xs text-slate-500 mt-1">Hostels, College Messes, Caterers & Hotels</p>
            <p className="text-xs text-slate-600 mt-3 leading-relaxed">
              Post leftover batches with dishes, quantities, and validity window. Get notified when an NGO claims it for immediate pickup.
            </p>
            <div className="mt-6 flex items-center text-xs font-bold text-emerald-700 group-hover:text-emerald-800 uppercase tracking-wide">
              <span>Sign Up / Post Surplus</span>
              <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* OPTION B: NGO */}
          <div 
            onClick={() => onSelectRole('ngo')}
            className="group relative bg-white p-8 rounded-3xl border-2 border-teal-100 hover:border-teal-600 shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
          >
            <div className="w-14 h-14 rounded-2xl bg-teal-100 group-hover:bg-teal-700 text-teal-800 group-hover:text-white flex items-center justify-center transition-colors mb-5 shadow-xs">
              <HeartHandshake className="w-7 h-7" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">Option B</span>
              <span className="text-xs font-semibold bg-teal-50 text-teal-800 px-3 py-1 rounded-full border border-teal-200">Collect Food</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 mt-3 group-hover:text-teal-800 transition-colors">
              I'm an NGO
            </h3>
            <p className="text-xs text-slate-500 mt-1">Food Relief Shelters & Community Volunteers</p>
            <p className="text-xs text-slate-600 mt-3 leading-relaxed">
              Receive live alerts about fresh food nearby. Sort by distance, check map directions, claim items, and deliver to hungry communities.
            </p>
            <div className="mt-6 flex items-center text-xs font-bold text-teal-700 group-hover:text-teal-800 uppercase tracking-wide">
              <span>Sign Up / Access Feed</span>
              <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

        </div>
      </section>

      {/* How it Works 3 Steps */}
      <section id="how-it-works-section" className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <span className="text-emerald-600 font-bold text-xs uppercase tracking-wider">Fast & Transparent</span>
          <h2 className="text-3xl font-extrabold text-slate-900 mt-1">How ShareBite Works in 3 Steps</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-lg">
              1
            </div>
            <h3 className="text-lg font-bold text-slate-800">1. Post Surplus in 60s</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              When lunch or dinner ends, the hostel staff inputs leftover items (rice, sambar, chapati, curry), quantity, and safe expiry window.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-lg">
              2
            </div>
            <h3 className="text-lg font-bold text-slate-800">2. Proximity NGO Match</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Nearby NGOs receive in-app and browser alerts. They see exact distances, validity countdown, contact numbers, and turn-by-turn navigation.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-lg">
              3
            </div>
            <h3 className="text-lg font-bold text-slate-800">3. Safe Pickup & Delivery</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              The NGO claims the post with 1 click to avoid double-claims, collects the containers, and marks it collected upon feeding the community.
            </p>
          </div>
        </div>
      </section>

      {/* Safety & Verification Highlight */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-emerald-600 text-white flex-shrink-0 flex items-center justify-center">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-lg font-bold text-emerald-950">Verified Organizations & Quality Assurance</h3>
            <p className="text-xs sm:text-sm text-emerald-800 leading-relaxed">
              Both food providers and NGOs undergo dual verification (Email & Phone OTP). Food items carry mandatory "Safe to consume until" deadlines to safeguard health.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
