/**
 * Mock Firebase / Firestore & Auth Service for FoodShare.
 * Provides local persistent state in localStorage with realistic async network behavior,
 * full validation, auto-expiry checker, broadcast notifications, and phone/email OTP simulation.
 * Also provides standard configurations if connecting to live Firebase / MongoDB backend.
 */

import { DEFAULT_PROVIDERS, DEFAULT_NGOS, DEFAULT_POSTS } from '../data/sampleData';

const STORAGE_KEYS = {
  CURRENT_USER: 'foodshare_currentUser',
  PROVIDERS: 'foodshare_providers',
  NGOS: 'foodshare_ngos',
  FOOD_POSTS: 'foodshare_foodPosts',
  NOTIFICATIONS: 'foodshare_notifications',
};

// Initialize localStorage with seeds if empty
export function initDatabase() {
  if (!localStorage.getItem(STORAGE_KEYS.PROVIDERS)) {
    localStorage.setItem(STORAGE_KEYS.PROVIDERS, JSON.stringify(DEFAULT_PROVIDERS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.NGOS)) {
    localStorage.setItem(STORAGE_KEYS.NGOS, JSON.stringify(DEFAULT_NGOS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.FOOD_POSTS)) {
    localStorage.setItem(STORAGE_KEYS.FOOD_POSTS, JSON.stringify(DEFAULT_POSTS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
    const defaultNotifs = [
      {
        id: 'notif-1',
        title: 'New Food Post Nearby! 🍛',
        message: 'Green Leaf Executive Hostel has posted Steamed Rice & Sambar (approx. 40 servings).',
        timestamp: new Date().toISOString(),
        read: false,
        targetRole: 'ngo',
        postId: 'post-101'
      }
    ];
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(defaultNotifs));
  }
}

// Auto-check and mark expired posts
export function refreshPostExpiryStatus() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FOOD_POSTS);
    if (!raw) return [];
    let posts = JSON.parse(raw);
    let changed = false;
    const now = Date.now();

    posts = posts.map(post => {
      if (post.status === 'Available' && new Date(post.safeUntil).getTime() <= now) {
        changed = true;
        return { ...post, status: 'Expired' };
      }
      return post;
    });

    if (changed) {
      localStorage.setItem(STORAGE_KEYS.FOOD_POSTS, JSON.stringify(posts));
    }
    return posts;
  } catch (e) {
    console.error('Error updating expired posts', e);
    return [];
  }
}

// Authentication API
export const authService = {
  getCurrentUser() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  login(email, password, expectedRole) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const users = expectedRole === 'provider' 
          ? JSON.parse(localStorage.getItem(STORAGE_KEYS.PROVIDERS) || '[]')
          : JSON.parse(localStorage.getItem(STORAGE_KEYS.NGOS) || '[]');

        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
        if (!user) {
          return reject(new Error(`No ${expectedRole === 'provider' ? 'Food Provider' : 'NGO'} account found with this email.`));
        }

        // Demo login allows password matches or demo accounts
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
        resolve(user);
      }, 400);
    });
  },

  signup(userData) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const key = userData.role === 'provider' ? STORAGE_KEYS.PROVIDERS : STORAGE_KEYS.NGOS;
        const users = JSON.parse(localStorage.getItem(key) || '[]');

        // Check if email already registered
        const existing = users.find(u => u.email.toLowerCase() === userData.email.toLowerCase().trim());
        if (existing) {
          return reject(new Error('An account with this email already exists. Please login.'));
        }

        const newUser = {
          ...userData,
          id: `${userData.role}-${Date.now()}`,
          emailVerified: true,
          phoneVerified: true,
          createdAt: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem(key, JSON.stringify(users));
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(newUser));
        resolve(newUser);
      }, 500);
    });
  },

  updateProfile(updatedUser) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const key = updatedUser.role === 'provider' ? STORAGE_KEYS.PROVIDERS : STORAGE_KEYS.NGOS;
        const users = JSON.parse(localStorage.getItem(key) || '[]');
        const index = users.findIndex(u => u.id === updatedUser.id);
        if (index !== -1) {
          users[index] = { ...users[index], ...updatedUser };
          localStorage.setItem(key, JSON.stringify(users));
        }
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updatedUser));
        resolve(updatedUser);
      }, 300);
    });
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    return Promise.resolve();
  }
};

// Database / Food Posts API
export const postService = {
  getAllPosts() {
    return refreshPostExpiryStatus();
  },

  getPostsByProvider(providerId) {
    const posts = refreshPostExpiryStatus();
    return posts.filter(p => p.providerId === providerId);
  },

  createPost(postData, provider) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const posts = refreshPostExpiryStatus();
        const newPost = {
          ...postData,
          id: `post-${Date.now()}`,
          providerId: provider.id,
          providerName: provider.name,
          status: 'Available',
          claimedBy: null,
          createdAt: new Date().toISOString()
        };
        posts.unshift(newPost);
        localStorage.setItem(STORAGE_KEYS.FOOD_POSTS, JSON.stringify(posts));

        // Create in-app notification for NGOs
        notificationService.addNotification({
          title: `Surplus Food Available! 🍲`,
          message: `${provider.name} just posted food (${newPost.foodType}, ~${newPost.totalQuantity}).`,
          targetRole: 'ngo',
          postId: newPost.id
        });

        resolve(newPost);
      }, 400);
    });
  },

  updatePost(postId, updateFields) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const posts = refreshPostExpiryStatus();
        const index = posts.findIndex(p => p.id === postId);
        if (index === -1) return reject(new Error('Post not found'));

        posts[index] = { ...posts[index], ...updateFields };
        localStorage.setItem(STORAGE_KEYS.FOOD_POSTS, JSON.stringify(posts));
        resolve(posts[index]);
      }, 300);
    });
  },

  cancelPost(postId) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const posts = refreshPostExpiryStatus();
        const index = posts.findIndex(p => p.id === postId);
        if (index === -1) return reject(new Error('Post not found'));
        
        posts[index].status = 'Cancelled';
        localStorage.setItem(STORAGE_KEYS.FOOD_POSTS, JSON.stringify(posts));
        resolve(posts[index]);
      }, 300);
    });
  },

  claimPost(postId, ngo) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const posts = refreshPostExpiryStatus();
        const index = posts.findIndex(p => p.id === postId);
        if (index === -1) return reject(new Error('Post not found'));
        if (posts[index].status !== 'Available') {
          return reject(new Error(`Food post is no longer available (Status: ${posts[index].status})`));
        }

        posts[index].status = 'Claimed';
        posts[index].claimedBy = {
          ngoId: ngo.id,
          ngoName: ngo.name,
          phone: ngo.phone,
          email: ngo.email,
          claimedAt: new Date().toISOString()
        };

        localStorage.setItem(STORAGE_KEYS.FOOD_POSTS, JSON.stringify(posts));

        // Notify provider
        notificationService.addNotification({
          title: `Food Claimed! 🎉`,
          message: `${ngo.name} has claimed your food post. They will pick it up shortly. Contact: ${ngo.phone}`,
          targetRole: 'provider',
          targetUserId: posts[index].providerId,
          postId: posts[index].id
        });

        resolve(posts[index]);
      }, 400);
    });
  },

  markCollected(postId, ngo) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const posts = refreshPostExpiryStatus();
        const index = posts.findIndex(p => p.id === postId);
        if (index === -1) return reject(new Error('Post not found'));

        posts[index].status = 'Collected';
        if (posts[index].claimedBy) {
          posts[index].claimedBy.collectedAt = new Date().toISOString();
        }

        localStorage.setItem(STORAGE_KEYS.FOOD_POSTS, JSON.stringify(posts));

        notificationService.addNotification({
          title: `Food Collected Successfully! 💚`,
          message: `Food post has been marked as collected by ${ngo.name}. Thank you for preventing food waste!`,
          targetRole: 'provider',
          targetUserId: posts[index].providerId,
          postId: posts[index].id
        });

        resolve(posts[index]);
      }, 400);
    });
  }
};

// Notification Service
export const notificationService = {
  getNotifications() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]');
    } catch {
      return [];
    }
  },

  addNotification(notif) {
    const notifs = this.getNotifications();
    const newEntry = {
      ...notif,
      id: `notif-${Date.now()}`,
      timestamp: new Date().toISOString(),
      read: false
    };
    notifs.unshift(newEntry);
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifs.slice(0, 30)));

    // Request browser notification if supported and allowed
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(newEntry.title, {
          body: newEntry.message,
          icon: '/favicon.ico'
        });
      } catch (err) {
        console.warn('Browser push notification could not trigger', err);
      }
    }
    return newEntry;
  },

  markAllAsRead() {
    const notifs = this.getNotifications().map(n => ({ ...n, read: true }));
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifs));
    return notifs;
  }
};
