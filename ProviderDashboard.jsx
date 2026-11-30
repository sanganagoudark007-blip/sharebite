import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { postService } from '../services/mockBackend';
import { getTimeRemaining, formatDateTime } from '../utils/geoUtils';
import { 
  PlusCircle, 
  Trash2, 
  UtensilsCrossed, 
  Clock, 
  MapPin, 
  Phone, 
  CheckCircle2, 
  AlertCircle, 
  Edit3, 
  XCircle, 
  Users, 
  ChefHat, 
  Calendar,
  Sparkles
} from 'lucide-react';

export default function ProviderDashboard() {
  const { currentUser } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [editingPostId, setEditingPostId] = useState(null);

  // Form Fields
  const [items, setItems] = useState([
    { name: 'Rice', quantity: '10', unit: 'kg' },
    { name: 'Dal / Sambar', quantity: '8', unit: 'litres' }
  ]);
  const [totalQuantity, setTotalQuantity] = useState('Approx 30 - 40 people');
  const [foodType, setFoodType] = useState('veg'); // 'veg' | 'non-veg'
  
  // Safe until: default 4 hours from right now
  const getDefaultExpiryString = () => {
    const d = new Date();
    d.setHours(d.getHours() + 4);
    // Format to YYYY-MM-DDThh:mm
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  };

  const [safeUntil, setSafeUntil] = useState(getDefaultExpiryString());
  const [pickupAddress, setPickupAddress] = useState(currentUser?.address || '');
  const [pickupLat, setPickupLat] = useState(currentUser?.lat || 12.9716);
  const [pickupLng, setPickupLng] = useState(currentUser?.lng || 77.6412);
  const [contactPhone, setContactPhone] = useState(currentUser?.phone || '');
  const [notes, setNotes] = useState('');

  // Load provider's posts
  const loadPosts = () => {
    if (!currentUser) return;
    const providerPosts = postService.getPostsByProvider(currentUser.id);
    setPosts(providerPosts);
    setLoading(false);
  };

  useEffect(() => {
    loadPosts();
    // Auto refresh every 15 seconds to check expiry
    const timer = setInterval(() => {
      loadPosts();
    }, 15000);
    return () => clearInterval(timer);
  }, [currentUser]);

  // Handle adding an item row
  const handleAddItemRow = () => {
    setItems([...items, { name: '', quantity: '', unit: 'kg' }]);
  };

  // Handle removing an item row
  const handleRemoveItemRow = (index) => {
    if (items.length === 1) return;
    setItems(items.filter((_, idx) => idx !== index));
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    setItems(updated);
  };

  // Reset form
  const resetForm = () => {
    setItems([{ name: 'Rice', quantity: '5', unit: 'kg' }]);
    setTotalQuantity('Approx 25 people');
    setFoodType('veg');
    setSafeUntil(getDefaultExpiryString());
    setNotes('');
    setEditingPostId(null);
  };

  // Submit Post
  const handleSubmitPost = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    // Validations
    const validItems = items.filter(it => it.name.trim() !== '' && it.quantity.trim() !== '');
    if (validItems.length === 0) {
      setError('Please add at least one food item with quantity.');
      return;
    }

    if (!totalQuantity.trim()) {
      setError('Please specify the total servings or quantity estimation.');
      return;
    }

    if (!safeUntil || new Date(safeUntil).getTime() <= Date.now()) {
      setError('Please choose a valid future expiry date & time.');
      return;
    }

    if (!pickupAddress.trim()) {
      setError('Pickup address is required.');
      return;
    }

    if (!contactPhone.trim()) {
      setError('Contact phone number is required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        items: validItems,
        totalQuantity,
        foodType,
        safeUntil: new Date(safeUntil).toISOString(),
        pickupLocation: {
          address: pickupAddress,
          lat: pickupLat,
          lng: pickupLng,
        },
        contactPhone,
        notes,
      };

      if (editingPostId) {
        await postService.updatePost(editingPostId, payload);
        setSuccessMsg('Food post updated successfully!');
      } else {
        await postService.createPost(payload, currentUser);
        setSuccessMsg('Surplus food posted successfully! Nearby NGOs have been alerted.');
      }

      resetForm();
      loadPosts();
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err) {
      setError(err.message || 'Failed to submit post');
    } finally {
      setSubmitting(false);
    }
  };

  // Cancel Post
  const handleCancelPost = async (postId) => {
    if (!window.confirm('Are you sure you want to cancel this food donation post?')) return;
    try {
      await postService.cancelPost(postId);
      loadPosts();
      setSuccessMsg('Post cancelled.');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  // Edit Post
  const handleStartEdit = (post) => {
    setEditingPostId(post.id);
    setItems(post.items.length > 0 ? post.items : [{ name: '', quantity: '', unit: 'kg' }]);
    setTotalQuantity(post.totalQuantity);
    setFoodType(post.foodType);
    setSafeUntil(new Date(new Date(post.safeUntil).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16));
    setPickupAddress(post.pickupLocation.address);
    setPickupLat(post.pickupLocation.lat);
    setPickupLng(post.pickupLocation.lng);
    setContactPhone(post.contactPhone);
    setNotes(post.notes || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white/10 rounded-full text-xs font-semibold text-emerald-200 mb-2">
            <ChefHat className="w-3.5 h-3.5" />
            <span>Food Provider Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">{currentUser?.name}</h1>
          <p className="text-emerald-100 text-xs sm:text-sm mt-1 max-w-xl">
            Post excess batches from your mess or kitchen immediately. Verified NGOs in your area receive instantaneous alerts to collect.
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <div className="bg-white/10 rounded-2xl p-4 text-center border border-white/10 min-w-[120px]">
            <div className="text-2xl font-bold text-white">{posts.filter(p => p.status === 'Available').length}</div>
            <div className="text-[11px] text-emerald-200">Active Listings</div>
          </div>
          <div className="bg-white/10 rounded-2xl p-4 text-center border border-white/10 min-w-[120px]">
            <div className="text-2xl font-bold text-emerald-300">
              {posts.filter(p => p.status === 'Collected').length}
            </div>
            <div className="text-[11px] text-emerald-200">Meals Rescued</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Form on Left/Top, History on Right/Bottom */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* SECTION 1: Share Leftover Food Form */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 shadow-md border border-slate-100">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingPostId ? 'Edit Food Post' : 'Share Leftover Food'}
                </h2>
                <p className="text-xs text-slate-500">Provide accurate dishes and quantities</p>
              </div>
            </div>

            {editingPostId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-slate-500 hover:text-slate-800 font-semibold"
              >
                Cancel Edit
              </button>
            )}
          </div>

          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center space-x-2 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center space-x-2 text-xs text-emerald-800">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmitPost} className="space-y-5">
            
            {/* Multiple Food Items */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                  Food Items & Quantities *
                </label>
                <button
                  type="button"
                  onClick={handleAddItemRow}
                  className="inline-flex items-center space-x-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Add Another Item</span>
                </button>
              </div>

              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div key={idx} className="flex items-center space-x-2">
                    <input
                      type="text"
                      placeholder="Item name (e.g. Rice, Chapati, Dal)"
                      value={item.name}
                      onChange={(e) => handleItemChange(idx, 'name', e.target.value)}
                      className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-emerald-500"
                      required
                    />
                    <input
                      type="number"
                      min="1"
                      placeholder="Qty"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                      className="w-20 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-emerald-500"
                      required
                    />
                    <select
                      value={item.unit}
                      onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                      className="px-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-emerald-500"
                    >
                      <option value="kg">kg</option>
                      <option value="plates">plates</option>
                      <option value="pieces">pieces</option>
                      <option value="litres">litres</option>
                      <option value="boxes">boxes</option>
                    </select>

                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItemRow(idx)}
                        className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Total approximate quantity / servings & Food Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Total Servings Estimate *
                </label>
                <div className="relative">
                  <Users className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={totalQuantity}
                    onChange={(e) => setTotalQuantity(e.target.value)}
                    placeholder="e.g. Around 40-50 people"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-emerald-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Food Category *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFoodType('veg')}
                    className={`py-2 text-xs font-bold rounded-xl border flex items-center justify-center space-x-1.5 transition-all ${
                      foodType === 'veg'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-300 inline-block" />
                    <span>Pure Veg</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFoodType('non-veg')}
                    className={`py-2 text-xs font-bold rounded-xl border flex items-center justify-center space-x-1.5 transition-all ${
                      foodType === 'non-veg'
                        ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-rose-300 inline-block" />
                    <span>Non-Veg</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Safe to Consume Until (Date & Time Picker) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                  Safe to Consume Until (Expiry Window) *
                </label>
                <span className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md font-medium">
                  Auto-expires after this
                </span>
              </div>
              <div className="relative">
                <Clock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="datetime-local"
                  value={safeUntil}
                  onChange={(e) => setSafeUntil(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-emerald-500 bg-white"
                  required
                />
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                Please set the maximum window food retains hygiene and temperature integrity.
              </p>
            </div>

            {/* Pickup Location & Contact Number */}
            <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Pickup Location (Editable) *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    placeholder="Exact address or landmark for pickup"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-emerald-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Direct Contact Number for Driver / NGO *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="10-digit number"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-emerald-500"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Optional Notes */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Special Instructions / Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Packed in 5 stainless containers, enter through back kitchen gate, ask for Mr. Ramesh."
                className="w-full p-3 text-xs rounded-xl border border-slate-200 focus:outline-emerald-500"
              />
            </div>

            {/* Post Food Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 active:scale-[0.99] transition-all disabled:opacity-60 flex items-center justify-center space-x-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>{submitting ? 'Broadcasting to NGOs...' : (editingPostId ? 'Update Food Post' : 'Post Surplus Food')}</span>
            </button>

          </form>
        </div>

        {/* SECTION 2: List of Provider's Posts (Available, Claimed, Collected, Expired) */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Your Food Posts History</h2>
              <p className="text-xs text-slate-500">Track claim statuses and past collections</p>
            </div>
            <button
              onClick={loadPosts}
              className="text-xs text-emerald-700 font-semibold hover:underline"
            >
              Refresh Status
            </button>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-400 bg-white rounded-3xl border border-slate-100">
              Loading posts...
            </div>
          ) : posts.length === 0 ? (
            <div className="p-10 text-center bg-white rounded-3xl border border-slate-100 space-y-3">
              <UtensilsCrossed className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-700">No surplus posts yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Use the form on the left whenever there is extra food from today's batch to feed nearby shelters.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => {
                const remaining = getTimeRemaining(post.safeUntil);

                return (
                  <div
                    key={post.id}
                    className="bg-white rounded-2xl p-5 shadow-xs border border-slate-100 transition-all hover:shadow-md space-y-4"
                  >
                    {/* Top Row: Category pill & Status badge */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                            post.foodType === 'veg'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {post.foodType === 'veg' ? 'Pure Veg' : 'Non-Veg'}
                        </span>
                        <span className="text-xs text-slate-400 font-medium">
                          {formatDateTime(post.createdAt)}
                        </span>
                      </div>

                      {/* Status Badges */}
                      <div>
                        {post.status === 'Available' && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 animate-pulse">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                            <span>Available</span>
                          </span>
                        )}
                        {post.status === 'Claimed' && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Claimed</span>
                          </span>
                        )}
                        {post.status === 'Collected' && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Collected</span>
                          </span>
                        )}
                        {post.status === 'Expired' && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-500">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Expired</span>
                          </span>
                        )}
                        {post.status === 'Cancelled' && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-600">
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Cancelled</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Food Items & Quantities */}
                    <div className="bg-slate-50/80 rounded-xl p-3 space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-800 pb-1 border-b border-slate-200">
                        <span>Items List</span>
                        <span className="text-emerald-700 font-semibold">{post.totalQuantity}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1 pt-1">
                        {post.items.map((it, i) => (
                          <div key={i} className="text-xs text-slate-600 flex justify-between">
                            <span className="truncate pr-1">• {it.name}:</span>
                            <span className="font-semibold text-slate-800">{it.quantity} {it.unit}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Expiry Window Countdown */}
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <div className="flex items-center space-x-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>Valid until: <strong>{formatDateTime(post.safeUntil)}</strong></span>
                      </div>
                      <span className={`font-semibold ${remaining.isExpired ? 'text-rose-500' : 'text-emerald-600'}`}>
                        {remaining.text}
                      </span>
                    </div>

                    {/* If Claimed or Collected: NGO Contact Details */}
                    {post.claimedBy && (
                      <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl space-y-1 text-xs">
                        <div className="font-bold text-teal-900 flex items-center justify-between">
                          <span>Claimed by: {post.claimedBy.ngoName}</span>
                          <span className="text-[10px] bg-teal-200 text-teal-900 px-1.5 py-0.5 rounded">Collector</span>
                        </div>
                        <p className="text-teal-800">
                          NGO Contact: <a href={`tel:${post.claimedBy.phone}`} className="font-semibold underline">{post.claimedBy.phone}</a> ({post.claimedBy.email})
                        </p>
                      </div>
                    )}

                    {/* Action Buttons for Active post */}
                    {post.status === 'Available' && (
                      <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                        <button
                          onClick={() => handleStartEdit(post)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center space-x-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleCancelPost(post.id)}
                          className="px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center space-x-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel Post</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
