import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 rounded-full border-2 border-white/10 border-t-purple-500 animate-spin mx-auto mb-4" />
        <p className="text-white/40 text-sm font-inter">Loading memories...</p>
      </div>
    </div>
  );
}

export function ProtectedRoute({ children }) {
  const { user, member, loading } = useAuth();

  if (loading) return <LoadingScreen />;

  // Must have a Firebase session AND be in the whitelist
  if (!user || !member) return <Navigate to="/login" replace />;

  return children;
}

export function AdminRoute({ children }) {
  const { user, member, loading } = useAuth();

  if (loading) return <LoadingScreen />;

  if (!user || !member) return <Navigate to="/login" replace />;
  if (!member.isAdmin)  return <Navigate to="/home"  replace />;

  return children;
}
