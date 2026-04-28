import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import Home from './pages/Home';
import DownloadDetail from './pages/DownloadDetail';
import Intermediate from './pages/Intermediate';
import AdminDashboard from './pages/Admin/Dashboard';
import { useAuthState } from './hooks/useAuthState';
import { AdsterraScript } from './components/AdsterraAds';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading } = useAuthState();
  
  if (loading) return null;
  // Permite acesso se for admin OU se for o e-mail do proprietário (para bootstrap inicial)
  if (!isAdmin && user?.email !== 'robsonbatista3@gmail.com') return <Navigate to="/" />;
  
  return <>{children}</>;
}

export default function App() {
  return (
    <Router>
      <div className="min-h-screen">
        {/* Scripts Globais Adsterra */}
        <AdsterraScript adKey="29186183" /> {/* Popunder */}
        <AdsterraScript adKey="29186185" /> {/* Social Bar */}
        
        <Routes>
          {/* Main User Routes with Navbar */}
          <Route path="/" element={<><Navbar /><Home /></>} />
          <Route path="/download/:id" element={<><Navbar /><DownloadDetail /></>} />
          
          {/* Special Intermediate Route (Full screen, no navbar) */}
          <Route path="/download/:id/preparing" element={<Intermediate />} />

          {/* Admin Routes */}
          <Route 
            path="/admin/*" 
            element={
              <ProtectedRoute>
                <Navbar />
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}
