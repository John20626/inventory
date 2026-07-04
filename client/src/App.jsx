import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import AppRoutes from './routes/AppRoutes';
import GlassBackground from './components/3d/GlassBackground';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        {/* Global Three.js drifting liquid background */}
        <GlassBackground />
        
        {/* Main route gates */}
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}
