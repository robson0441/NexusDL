import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Loader2, 
  ShieldCheck, 
  Download as DownloadIcon, 
  ExternalLink,
  ChevronLeft,
  Lock,
  LockOpen
} from 'lucide-react';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Download } from '../types';
import { AdPlaceholder } from '../components/AdPlaceholder';

const TIMER_SECONDS = 10;

export default function Intermediate() {
  const { id } = useParams();
  const [download, setDownload] = useState<Download | null>(null);
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [isReady, setIsReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchDetail() {
      if (!id) return;
      try {
        const dSnap = await getDoc(doc(db, 'downloads', id));
        if (!dSnap.exists()) {
          navigate('/');
          return;
        }
        setDownload({ ...dSnap.data(), id: dSnap.id } as Download);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchDetail();
  }, [id, navigate]);

  useEffect(() => {
    if (loading || isReady) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsReady(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, isReady]);

  const handleFinalDownload = async () => {
    if (!download) return;
    try {
      await updateDoc(doc(db, 'downloads', download.id), {
        downloadCount: increment(1)
      });
      window.open(download.downloadUrl, '_blank');
    } catch (err) {
      console.error(err);
      window.open(download.downloadUrl, '_blank');
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[#030712]">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="animate-spin text-cyan-500" size={48} />
        <span className="font-mono text-white/40 uppercase tracking-widest text-xs">Preparando ambiente seguro...</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#030712] atmosphere flex items-center justify-center p-6 pb-24">
      <div className="max-w-4xl w-full flex flex-col gap-8">
        
        {/* Banner Ad Top */}
        <div className="w-full">
          <AdPlaceholder type="banner" className="h-28" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Main Card */}
          <div className="md:col-span-8">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass rounded-[40px] p-10 md:p-16 flex flex-col items-center text-center relative overflow-hidden"
            >
              {/* Background Glow */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50" />

              <div className="w-24 h-24 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mb-8">
                {isReady ? (
                  <LockOpen className="text-green-500 animate-bounce" size={40} />
                ) : (
                  <Lock className="text-cyan-500" size={40} />
                )}
              </div>

              <h2 className="text-3xl font-black mb-4 tracking-tighter">
                O arquivo está <span className="text-cyan-500">quase pronto.</span>
              </h2>
              
              <p className="text-white/50 mb-10 max-w-sm">
                Aguarde alguns segundos enquanto verificamos a integridade do link {download?.title}.
              </p>

              <AnimatePresence mode="wait">
                {!isReady ? (
                  <motion.div 
                    key="timer"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex flex-col items-center"
                  >
                    <div className="relative w-32 h-32 flex items-center justify-center mb-4">
                      <svg className="w-full h-full -rotate-90">
                        <circle 
                          cx="64" cy="64" r="58"
                          fill="transparent"
                          stroke="rgba(255,255,255,0.05)"
                          strokeWidth="8"
                        />
                        <motion.circle 
                          cx="64" cy="64" r="58"
                          fill="transparent"
                          stroke="#06b6d4"
                          strokeWidth="8"
                          strokeDasharray="364"
                          animate={{ strokeDashoffset: 364 - (timeLeft / TIMER_SECONDS) * 364 }}
                          transition={{ duration: 1, ease: "linear" }}
                        />
                      </svg>
                      <span className="absolute text-4xl font-black">{timeLeft}</span>
                    </div>
                    <span className="text-xs font-mono uppercase tracking-[0.3em] text-white/30">Segundos</span>
                  </motion.div>
                ) : (
                    <motion.div 
                    key="button"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full space-y-4"
                  >
                    <button 
                      onClick={handleFinalDownload}
                      className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-black py-6 rounded-2xl text-2xl transition-all flex items-center justify-center gap-4 shadow-2xl shadow-cyan-600/40"
                    >
                      <span>BAIXAR ARQUIVO</span>
                      <DownloadIcon size={28} />
                    </button>

                    <a 
                      href="https://www.highperformatnetwork.com/29186186/" 
                      target="_blank" 
                      rel="noreferrer"
                      className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 text-sm"
                    >
                      <ExternalLink size={18} />
                      SERVIDOR ALTERNATIVO (ULTRA VELOZ)
                    </a>

                    <div className="mt-6 flex items-center justify-center gap-2 text-green-500 text-sm font-bold uppercase tracking-wider animate-pulse">
                      <ShieldCheck size={18} />
                      <span>Verificação Completa</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Disclaimer */}
              <div className="mt-12 pt-8 border-t border-white/5 w-full flex flex-col items-center">
                <span className="text-[10px] text-white/20 uppercase tracking-widest mb-4">Parceiros</span>
                <div className="flex gap-4 opacity-30 grayscale">
                  <div className="w-8 h-8 rounded-lg bg-white/20" />
                  <div className="w-8 h-8 rounded-lg bg-white/20" />
                  <div className="w-8 h-8 rounded-lg bg-white/20" />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Side Ads Column */}
          <div className="md:col-span-4 flex flex-col gap-8">
            <AdPlaceholder type="popup" className="w-full aspect-square md:flex-1" />
            <div className="glass rounded-3xl p-8 flex flex-col items-center justify-center">
               <span className="text-xs text-white/30 uppercase mb-4">Dica de Segurança</span>
               <p className="text-xs text-white/50 text-center leading-relaxed">
                 Nunca forneça senhas ou dados bancários em páginas de download. O NexusDL nunca solicitará informações confidenciais.
               </p>
            </div>
            <AdPlaceholder type="popup" className="w-full aspect-square md:flex-1" />
          </div>
        </div>

        {/* Banner Ad Bot */}
        <div className="w-full">
          <AdPlaceholder type="banner" className="h-28" />
        </div>
      </div>

      <Link to="/" className="fixed bottom-10 left-1/2 -translate-x-1/2 text-white/30 hover:text-white transition-colors flex items-center gap-2 text-xs font-bold uppercase tracking-widest border border-white/5 px-6 py-3 rounded-full glass">
        <ChevronLeft size={16} />
        Sair do Modo Seguro
      </Link>
    </div>
  );
}
