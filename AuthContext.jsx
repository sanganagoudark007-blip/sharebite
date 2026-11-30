import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService, notificationService, initDatabase } from '../services/mockBackend';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Initialise Database with realistic dummy data
    initDatabase();
    const user = authService.getCurrentUser();
    setCurrentUser(user);
    loadNotifications();
    setLoading(false);

    // Refresh notifications every 10 seconds for real-time feel
    const interval = setInterval(() => {
      loadNotifications();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const loadNotifications = () => {
    const list = notificationService.getNotifications();
    setNotifications(list);
    setUnreadCount(list.filter(n => !n.read).length);
  };

  const login = async (email, password, role) => {
    const user = await authService.login(email, password, role);
    setCurrentUser(user);
    loadNotifications();
    return user;
  };

  const signup = async (userData) => {
    const user = await authService.signup(userData);
    setCurrentUser(user);
    loadNotifications();
    return user;
  };

  const updateProfile = async (updatedData) => {
    const updated = await authService.updateProfile(updatedData);
    setCurrentUser(updated);
    return updated;
  };

  const logout = async () => {
    await authService.logout();
    setCurrentUser(null);
  };

  const clearNotifications = () => {
    const readList = notificationService.markAllAsRead();
    setNotifications(readList);
    setUnreadCount(0);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        login,
        signup,
        updateProfile,
        logout,
        notifications,
        unreadCount,
        loadNotifications,
        clearNotifications,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
