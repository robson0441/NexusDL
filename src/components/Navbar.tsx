import React from 'react';
import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, LayoutGrid, Star, LogIn, LogOut, LayoutDashboard, Menu, X } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup, signOut } from 'firebase/auth';
import { useAuthState } from '../hooks/useAuthState';
import { cn } from '../lib/utils';

export const Navbar: React.FC = () => {
  const { user, isAdmin } = useAuthState();
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const navigate = useNavigate();

  React.useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      console.error("Login Error:", error);
      if (error.code === 'auth/unauthorized-domain') {
        alert("Este domínio não está autorizado no Firebase Console. Adicione seu URL em Authentication > Settings > Authorized Domains.");
      } else {
        alert("Erro ao fazer login: " + (error.message || "Tente novamente"));
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-4",
      scrolled ? "bg-[#030712]/80 backdrop-blur-md border-b border-white/5 py-3" : "bg-transparent"
    )}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-cyan-500 rounded-xl flex items-center justify-center rotate-3 group-hover:rotate-0 transition-transform shadow-lg shadow-cyan-500/20">
            <LayoutGrid className="text-white" size={24} />
          </div>
          <span className="font-display font-black text-2xl tracking-tighter">
            NEXUS<span className="text-cyan-500">DL</span>
          </span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          <Link to="/" className="text-sm font-medium hover:text-cyan-400 transition-colors">Início</Link>
          <Link to="/categories" className="text-sm font-medium hover:text-cyan-400 transition-colors">Categorias</Link>
          <Link to="/popular" className="text-sm font-medium hover:text-cyan-400 transition-colors">Populares</Link>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <button className="p-2 hover:bg-white/5 rounded-full transition-colors text-white/60 hover:text-white">
            <Search size={20} />
          </button>
          
          {user ? (
            <div className="flex items-center gap-4">
              {(isAdmin || user.email === 'robsonbatista3@gmail.com') && (
                <Link to="/admin" className="p-2 hover:bg-white/5 rounded-full transition-colors text-cyan-500 hover:text-cyan-400">
                  <LayoutDashboard size={20} />
                </Link>
              )}
              <div className="w-10 h-10 rounded-full border border-white/10 p-0.5">
                <img src={user.photoURL || ''} alt="avatar" className="w-full h-full rounded-full" />
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 hover:bg-white/5 rounded-full transition-colors text-red-500"
              >
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <button 
              onClick={handleLogin}
              className="px-5 py-2 bg-white text-black font-bold rounded-full text-sm hover:bg-cyan-500 hover:text-white transition-all flex items-center gap-2"
            >
              <LogIn size={18} />
              <span>Login</span>
            </button>
          )}
        </div>

        {/* Mobile Toggle */}
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2">
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden absolute top-full left-0 right-0 bg-[#030712] border-t border-white/5 p-6 flex flex-col gap-6"
        >
          <Link to="/" onClick={() => setMobileMenuOpen(false)}>Início</Link>
          <Link to="/categories" onClick={() => setMobileMenuOpen(false)}>Categorias</Link>
          <Link to="/popular" onClick={() => setMobileMenuOpen(false)}>Populares</Link>
          <hr className="border-white/5" />
          <button onClick={handleLogin} className="flex items-center gap-2">Login</button>
        </motion.div>
      )}
    </nav>
  );
};
