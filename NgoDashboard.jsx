import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { postService } from '../services/mockBackend';
import { calculateDistance, getTimeRemaining, formatDateTime } from '../utils/geoUtils';
import LeafletMapView from './LeafletMapView';
import { 
  HeartHandshake, 
  MapPin, 
  Navigation, 
  Phone, 
  Mail, 
  Clock, 
  CheckCircle2, 
  Filter, 
  UtensilsCrossed, 
  ArrowUpDown, 
  ShieldCheck, 
  Sparkles,
  ExternalLink,
  ChevronRight,
  X,
  History,
  AlertCircle
} from 'lucide-react';

export default function NgoDashboard() {
  const { currentUser } = useAuth();
  const [posts, setPosts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [filterType, setFilterType] = useState('all'); // 'all' | 'veg' | 'non-veg'
  const [sortBy, setSortBy] = useState('nearest'); // 'nearest' | 'expiry' | 'newest'
  const [activeTab, setActiveTab] = useState('feed'); // 'feed' | 'history'
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const loadData = () => {
    const allPosts = postService.getAllPosts();
    setPosts(allPosts);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    // Refresh periodically for live feed & countdown
    const timer = setInterval(() => {
      loadData();
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  // Filter & Sort Available posts
  const availablePosts = posts
    .filter(p => p.status === 'Available')
    .filter(p => {
      if (filterType === 'all') return true;
      return p.foodType === filterType;
    })
    .map(p => {
      const dist = calculateDistance(
        currentUser?.lat,
        currentUser?.lng,
        p.pickupLocation?.lat,
        p.pickupLocation?.lng
      );
      const remaining = getTimeRemaining(p.safeUntil);
      return { ...p, distanceKm: dist, remaining };
    })
    .sort((a, b) => {
      if (sortBy === 'nearest') {
        return (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999);
      }
      if (sortBy === 'expiry') {
        return a.remaining.totalMs - b.remaining.totalMs;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  // History of collections claimed or completed by this NGO
  const myCollectionHistory = posts.filter(
    p => p.claimedBy && p.claimedBy.ngoId === currentUser?.id
  );

  // Claim Food Handler
  const handleClaimFood = async (post) => {
    if (!window.confirm(`Are you sure you want to claim this food from "${post.providerName}"? Once claimed, other NGOs cannot claim it.`)) {
      return;
    }

    setActionLoading(true);
    try {
      await postService.claimPost(post.id, currentUser);
      setToastMessage(`Success! You have claimed the food from ${post.providerName}.`);
      loadData();
      // Keep modal open with updated status
      const updated = postService.getAllPosts().find(p => p.id === post.id);
      setSelectedPost(updated);
      setTimeout(() => setToastMessage(''), 5000);
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Mark as Collected Handler
  const handleMarkCollected = async (post) => {
    if (!window.confirm('Confirm that your team has collected and received the surplus food?')) {
      return;
    }

    setActionLoading(true);
    try {
      await postService.markCollected(post.id, currentUser);
      setToastMessage('Awesome! Marked as collected. Thank you for rescuing this surplus meal.');
      loadData();
      setSelectedPost(null);
      setTimeout(() => setToastMessage(''), 5000);
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Open Google Maps navigation in new tab
  const handleGetDirections = (loc) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${loc.lat},${loc.lng}&travelmode=driving`;
    window.open(url, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Welcome / Metric Card */}
      <div className="bg-gradient-to-r from-teal-800 via-emerald-800 to-teal-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white/10 rounded-full text-xs font-semibold text-teal-200 mb-2">
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>NGO Live Radar & Rescue</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">{currentUser?.name}</h1>
          <p className="text-teal-100 text-xs sm:text-sm mt-1 max-w-xl">
            Operating in <span className="font-semibold text-white">{currentUser?.area || 'Coverage Area'}</span>. 
            Feed auto-calculates travel distances and highlights nearest expiring batches first.
          </p>
        </div>

        {/* View toggle (Live Feed vs Collection History) */}
        <div className="flex bg-black/20 p-1.5 rounded-2xl backdrop-blur-md">
          <button
            onClick={() => setActiveTab('feed')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'feed'
                ? 'bg-white text-teal-900 shadow-sm'
                : 'text-teal-200 hover:text-white'
            }`}
          >
            Live Surplus Feed ({availablePosts.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'history'
                ? 'bg-white text-teal-900 shadow-sm'
                : 'text-teal-200 hover:text-white'
            }`}
          >
            My Pickups ({myCollectionHistory.length})
          </button>
        </div>
      </div>

      {/* Toast Alert */}
      {toastMessage && (
        <div className="p-4 bg-emerald-600 text-white rounded-2xl shadow-lg flex items-center justify-between text-xs font-semibold animate-bounce">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage('')} className="text-emerald-200 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* LIVE FEED TAB */}
      {activeTab === 'feed' && (
        <div className="space-y-6">
          
          {/* Controls Bar: Sort, Filter, Auto-refresh indicator */}
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex flex-wrap items-center justify-between gap-4">
            
            {/* Filter buttons */}
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide mr-1 flex items-center">
                <Filter className="w-3.5 h-3.5 mr-1" /> Type:
              </span>
              <button
                onClick={() => setFilterType('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  filterType === 'all'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                All Food
              </button>
              <button
                onClick={() => setFilterType('veg')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  filterType === 'veg'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Pure Veg Only
              </button>
              <button
                onClick={() => setFilterType('non-veg')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  filterType === 'non-veg'
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Non-Veg
              </button>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center">
                <ArrowUpDown className="w-3.5 h-3.5 mr-1" /> Sort:
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 focus:outline-emerald-500"
              >
                <option value="nearest">Nearest to Me (KM)</option>
                <option value="expiry">Soonest Expiry (Urgent)</option>
                <option value="newest">Recently Posted</option>
              </select>
            </div>
          </div>

          {/* Feed Cards Grid */}
          {loading ? (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-100 text-slate-400">
              Scanning for nearby surplus food posts...
            </div>
          ) : availablePosts.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-100 space-y-3">
              <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto text-emerald-600">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-slate-800 text-base">All surplus food currently collected!</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                No uncollected meals matching your criteria right now. Keep this tab open; real-time notifications will chime the moment a hostel or hotel posts leftovers.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availablePosts.map((post) => {
                const isUrgent = post.remaining.hours < 2;

                return (
                  <div
                    key={post.id}
                    className="bg-white rounded-3xl p-5 shadow-xs border border-slate-100 hover:shadow-xl hover:border-emerald-200 transition-all duration-300 flex flex-col justify-between group"
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-center justify-between mb-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                            post.foodType === 'veg'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {post.foodType === 'veg' ? 'Pure Veg' : 'Non-Veg'}
                        </span>

                        {post.distanceKm !== null && (
                          <span className="flex items-center space-x-1 text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200">
                            <Navigation className="w-3 h-3 text-teal-600" />
                            <span>{post.distanceKm} km away</span>
                          </span>
                        )}
                      </div>

                      {/* Provider Name */}
                      <h3 className="font-extrabold text-slate-900 text-base group-hover:text-emerald-700 transition-colors">
                        {post.providerName}
                      </h3>
                      
                      {/* Location snippet */}
                      <div className="flex items-center space-x-1.5 text-xs text-slate-500 mt-1 mb-3">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{post.pickupLocation?.address}</span>
                      </div>

                      {/* Food Items Box */}
                      <div className="bg-slate-50 rounded-2xl p-3.5 space-y-1.5 mb-4 border border-slate-100">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                          <span className="flex items-center space-x-1">
                            <UtensilsCrossed className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Food Items</span>
                          </span>
                          <span className="text-emerald-700">{post.totalQuantity}</span>
                        </div>
                        <ul className="text-xs text-slate-600 space-y-1 pt-1">
                          {post.items.map((it, idx) => (
                            <li key={idx} className="flex justify-between">
                              <span className="truncate mr-1">• {it.name}</span>
                              <span className="font-semibold text-slate-700">{it.quantity} {it.unit}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Expiry Countdown */}
                      <div className={`p-2.5 rounded-xl flex items-center justify-between text-xs mb-4 ${
                        isUrgent ? 'bg-amber-50 text-amber-900 border border-amber-200' : 'bg-slate-50 text-slate-600'
                      }`}>
                        <div className="flex items-center space-x-1.5">
                          <Clock className={`w-3.5 h-3.5 ${isUrgent ? 'text-amber-600 animate-pulse' : 'text-slate-400'}`} />
                          <span className="font-medium">Safe Until:</span>
                        </div>
                        <span className="font-bold">{post.remaining.text}</span>
                      </div>
                    </div>

                    {/* Action button to view details & map */}
                    <button
                      onClick={() => setSelectedPost(post)}
                      className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs shadow-emerald-600/20 flex items-center justify-center space-x-1.5 transition-colors"
                    >
                      <span>View Map, Contact & Claim</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      )}

      {/* MY PICKUPS / HISTORY TAB */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center space-x-2">
              <History className="w-5 h-5 text-teal-600" />
              <h2 className="text-lg font-bold text-slate-900">Your Claimed & Collected Food History</h2>
            </div>
            <span className="text-xs text-slate-500">{myCollectionHistory.length} total assignments</span>
          </div>

          {myCollectionHistory.length === 0 ? (
            <div className="text-center py-12 text-slate-400 space-y-2">
              <UtensilsCrossed className="w-10 h-10 mx-auto text-slate-300" />
              <p className="text-xs">You haven't claimed any surplus meals yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {myCollectionHistory.map(post => (
                <div 
                  key={post.id} 
                  className="p-5 rounded-2xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-teal-300 transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        post.status === 'Collected' 
                          ? 'bg-teal-100 text-teal-800' 
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {post.status}
                      </span>
                      <span className="text-xs text-slate-400">
                        Claimed {post.claimedBy?.claimedAt ? formatDateTime(post.claimedBy.claimedAt) : ''}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-900">{post.providerName}</h4>
                    <p className="text-xs text-slate-600">
                      Dishes: {post.items.map(i => `${i.name} (${i.quantity} ${i.unit})`).join(', ')}
                    </p>
                    <p className="text-xs text-slate-500 flex items-center space-x-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{post.pickupLocation.address}</span>
                    </p>
                  </div>

                  <div className="flex items-center space-x-2 flex-shrink-0">
                    <a
                      href={`tel:${post.contactPhone}`}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-semibold text-slate-700 flex items-center space-x-1"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call Provider</span>
                    </a>

                    {post.status === 'Claimed' && (
                      <button
                        onClick={() => handleMarkCollected(post)}
                        disabled={actionLoading}
                        className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center space-x-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark as Collected</span>
                      </button>
                    )}

                    <button
                      onClick={() => setSelectedPost(post)}
                      className="px-3 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-600"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL: POST DETAILS WITH EMBEDDED MAP, GET DIRECTIONS, CLICK TO CALL & CLAIM */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="p-6 bg-gradient-to-r from-slate-50 to-white border-b border-slate-100 flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    selectedPost.foodType === 'veg' 
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}>
                    {selectedPost.foodType === 'veg' ? 'Pure Veg' : 'Non-Veg'}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    Status: <strong className="text-slate-800">{selectedPost.status}</strong>
                  </span>
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 mt-1">{selectedPost.providerName}</h2>
              </div>
              <button
                onClick={() => setSelectedPost(null)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              
              {/* Embedded Map Section */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Pickup Location & Live Route Preview</span>
                  </span>
                  <button
                    onClick={() => handleGetDirections(selectedPost.pickupLocation)}
                    className="text-emerald-700 hover:text-emerald-800 font-bold flex items-center space-x-1 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200"
                  >
                    <span>Get Directions in Google Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>

                {/* Leaflet map with openStreetMap tile */}
                <LeafletMapView
                  providerLocation={selectedPost.pickupLocation}
                  ngoLocation={{ lat: currentUser?.lat, lng: currentUser?.lng }}
                  providerName={selectedPost.providerName}
                  height="220px"
                />

                <p className="text-xs text-slate-500 pt-1">
                  <strong>Address:</strong> {selectedPost.pickupLocation?.address}
                </p>
              </div>

              {/* Items Detail Table */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-800 pb-1 border-b border-slate-200">
                  <span>Dish / Food Item</span>
                  <span>Quantity</span>
                </div>
                <div className="space-y-1.5 pt-1">
                  {selectedPost.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between text-xs text-slate-700">
                      <span>{it.name}</span>
                      <span className="font-bold text-emerald-800">{it.quantity} {it.unit}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between text-xs">
                  <span className="text-slate-500">Estimated Portions:</span>
                  <span className="font-bold text-slate-900">{selectedPost.totalQuantity}</span>
                </div>
              </div>

              {/* Notes & Expiry */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 text-amber-900 space-y-1">
                  <div className="flex items-center space-x-1 font-bold">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Safe To Consume Until</span>
                  </div>
                  <p className="font-bold text-sm text-amber-950">{formatDateTime(selectedPost.safeUntil)}</p>
                  <p className="text-[11px] text-amber-700">{getTimeRemaining(selectedPost.safeUntil).text}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-slate-700 space-y-1">
                  <span className="font-bold text-slate-800">Special Pickup Notes:</span>
                  <p className="text-slate-600 text-xs leading-relaxed italic">
                    "{selectedPost.notes || 'No special notes provided. Standard kitchen pickup.'}"
                  </p>
                </div>
              </div>

              {/* Provider Contact Section */}
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-emerald-900">Direct Kitchen Contact</span>
                  <p className="text-xs text-emerald-700 mt-0.5">Contact provider for pickup coordination</p>
                </div>

                <div className="flex items-center space-x-2">
                  <a
                    href={`tel:${selectedPost.contactPhone}`}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center space-x-1.5 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call {selectedPost.contactPhone}</span>
                  </a>
                </div>
              </div>

            </div>

            {/* Modal Footer / Claim Action */}
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-xl"
              >
                Close Window
              </button>

              {selectedPost.status === 'Available' ? (
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleClaimFood(selectedPost)}
                  className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md shadow-teal-600/20 flex items-center space-x-1.5 transition-all active:scale-95 disabled:opacity-50"
                >
                  <HeartHandshake className="w-4 h-4" />
                  <span>Claim / I will collect this</span>
                </button>
              ) : selectedPost.status === 'Claimed' && selectedPost.claimedBy?.ngoId === currentUser?.id ? (
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleMarkCollected(selectedPost)}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center space-x-1.5 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Mark as Collected</span>
                </button>
              ) : (
                <span className="text-xs font-bold text-slate-500">
                  This post is already {selectedPost.status}
                </span>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
