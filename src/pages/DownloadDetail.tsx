import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Download as DownloadIcon, 
  Share2, 
  ShieldCheck, 
  Clock, 
  FileText,
  AlertTriangle,
  Info
} from 'lucide-react';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Download, Category } from '../types';
import { AdPlaceholder } from '../components/AdPlaceholder';
import { formatDate } from '../lib/utils';

export default function DownloadDetail() {
  const { id } = useParams();
  const [download, setDownload] = useState<Download | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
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
        const data = { ...dSnap.data(), id: dSnap.id } as Download;
        setDownload(data);

        const cSnap = await getDoc(doc(db, 'categories', data.categoryId));
        if (cSnap.exists()) {
          setCategory({ ...cSnap.data(), id: cSnap.id } as Category);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchDetail();
  }, [id, navigate]);

  const handleStartDownloadFlow = async () => {
    if (!id) return;
    try {
      // Increment click count
      await updateDoc(doc(db, 'downloads', id), {
        clickCount: increment(1)
      });
      // Navigate to intermediate page
      navigate(`/download/${id}/preparing`);
    } catch (err) {
      console.error(err);
      navigate(`/download/${id}/preparing`); // Navigate anyway as fallback
    }
  };

  if (loading) return (
    <div className="pt-32 flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
      <span className="text-white/40 animate-pulse">Consultando base de dados...</span>
    </div>
  );

  if (!download) return null;

  return (
    <div className="pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        <Link to="/" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-12 group">
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span>Voltar ao catálogo</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column: Image and Main Info */}
          <div className="lg:col-span-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-3xl overflow-hidden p-8 md:p-12"
            >
              <div className="flex flex-col md:flex-row gap-10">
                <div className="w-full md:w-64 h-64 shrink-0 rounded-2xl overflow-hidden border border-white/10">
                  <img 
                    src={download.imageUrl || 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?q=80&w=1000'}
                    alt={download.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 bg-white/10 rounded-full text-[10px] font-bold uppercase tracking-widest text-white/60">
                      {category?.name || 'Recurso'}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] text-green-500 font-bold uppercase">
                      <ShieldCheck size={14} />
                      Verificado
                    </span>
                  </div>
                  
                  <h1 className="text-4xl md:text-5xl font-black mb-6 tracking-tighter">
                    {download.title}
                  </h1>

                  <div className="flex flex-wrap gap-6 mb-10 text-white/60 text-sm">
                    <div className="flex items-center gap-2">
                      <Clock size={16} />
                      <span>{formatDate(download.createdAt?.toDate?.() || new Date())}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <DownloadIcon size={16} />
                      <span>{download.clickCount || 0} Downloads</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FileText size={16} />
                      <span>v2.4.1</span>
                    </div>
                  </div>

                  <button 
                    onClick={handleStartDownloadFlow}
                    className="w-full md:w-auto px-10 py-5 bg-cyan-600 hover:bg-cyan-500 text-white font-black text-xl rounded-2xl transition-all flex items-center justify-center gap-3 shadow-lg shadow-cyan-600/20 active:scale-95"
                  >
                    <DownloadIcon />
                    BAIXAR AGORA
                  </button>
                </div>
              </div>

              <div className="mt-16 border-t border-white/5 pt-12">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Info className="text-orange-500" size={20} />
                  Sobre este arquivo
                </h3>
                <div className="prose prose-invert max-w-none text-white/70 leading-relaxed mb-12">
                  {download.description || 'Nenhuma descrição detalhada disponível.'}
                </div>
                
                <AdPlaceholder type="banner" />
              </div>
            </motion.div>
          </div>

          {/* Right Column: Sidebar */}
          <div className="lg:col-span-4 flex flex-col gap-8">
            <div className="glass rounded-3xl p-8">
              <h4 className="font-bold mb-6 flex items-center gap-2">
                <AlertTriangle className="text-yellow-500" size={18} />
                Segurança
              </h4>
              <p className="text-sm text-white/50 leading-loose">
                Recomendamos sempre passar um antivírus após o download. Todos os nossos links são verificados pela comunidade NexusDL.
              </p>
              <div className="mt-8 pt-8 border-t border-white/5">
                <button className="w-full py-4 bg-white/5 hover:bg-white/10 rounded-xl transition-all flex items-center justify-center gap-2 text-sm font-bold">
                  <Share2 size={16} />
                  COMPARTILHAR
                </button>
              </div>
            </div>

            <AdPlaceholder type="popup" className="w-full h-auto aspect-square" />
            
            <div className="glass rounded-3xl p-8">
              <h4 className="font-bold mb-6">Recomendados</h4>
              <div className="flex flex-col gap-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex gap-4 group cursor-pointer">
                    <div className="w-16 h-16 rounded-xl bg-white/5 shrink-0" />
                    <div>
                      <div className="font-bold text-sm group-hover:text-orange-500 transition-colors">Sugestão #{i}</div>
                      <div className="text-xs text-white/40 mt-1">Tools & Utils</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
