import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, ChevronRight, LayoutGrid, Flame, Clock } from 'lucide-react';
import { collections, db } from '../lib/firebase';
import { query, where, getDocs, limit, orderBy, onSnapshot } from 'firebase/firestore';
import { Download, Category } from '../types';
import { DownloadCard } from '../components/DownloadCard';
import { AdPlaceholder } from '../components/AdPlaceholder';
import { CardSkeleton } from '../components/Skeleton';

export default function Home() {
  const [downloads, setDownloads] = useState<Download[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let unsubscribeDownloads: () => void;
    let unsubscribeCategories: () => void;

    // Fetch active downloads
    const dQuery = query(collections.downloads, where('status', '==', 'active'), limit(40));
    unsubscribeDownloads = onSnapshot(dQuery, (snapshot) => {
      setDownloads(snapshot.docs.map(d => ({ ...d.data(), id: d.id } as Download)));
      setLoading(false);
    }, (err) => {
      console.error("Erro ao carregar downloads:", err);
      setLoading(false);
    });

    // Fetch all categories
    unsubscribeCategories = onSnapshot(collections.categories, (snapshot) => {
      setCategories(snapshot.docs.map(c => ({ ...c.data(), id: c.id } as Category)));
    }, (err) => {
      console.error("Erro ao carregar categorias:", err);
    });

    return () => {
      if (unsubscribeDownloads) unsubscribeDownloads();
      if (unsubscribeCategories) unsubscribeCategories();
    };
  }, []);

  const filteredDownloads = downloads.filter(d => 
    d.title.toLowerCase().includes(search.toLowerCase()) ||
    d.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="pt-24 pb-20 atmosphere">
      {/* Hero Section */}
      <section className="px-6 mb-20 relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl bg-gradient-to-br from-cyan-600 to-blue-900 p-12 md:p-20 relative overflow-hidden shadow-2xl shadow-cyan-900/20"
          >
            <div className="max-w-2xl">
              <span className="inline-block px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-widest mb-6">
                Direct Content
              </span>
              <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-6 leading-tight">
                SEU HUB DE <br />
                <span className="text-white/20">DOWNLOADS.</span>
              </h1>
              <p className="text-lg text-white/80 mb-10 max-w-lg">
                Acesse milhares de arquivos, ferramentas e recursos exclusivos com a melhor velocidade e segurança.
              </p>
              
              <div className="relative max-w-md group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50 group-focus-within:text-white transition-colors" />
                <input 
                  type="text" 
                  placeholder="Pesquisar ferramentas, apps ou jogos..."
                  className="w-full bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl py-4 pl-12 pr-6 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Abstract Shapes */}
            <div className="absolute top-0 right-0 w-1/2 h-full hidden md:block opacity-20 pointer-events-none">
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] border-[40px] border-white rounded-full" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6">
        {/* Ad Space */}
        <section className="mb-16">
          <AdPlaceholder type="banner" className="h-32" />
        </section>

        {/* Categories Grid */}
        <section className="mb-16 overflow-x-auto no-scrollbar">
          <div className="flex gap-4 pb-4">
            {categories.map(cat => (
              <button 
                key={cat.id}
                className="whitespace-nowrap px-6 py-3 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 hover:border-white/20 transition-all font-medium text-sm"
              >
                {cat.name}
              </button>
            ))}
          </div>
        </section>

        {/* Downloads Catalog */}
        <section className="mb-20">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <Flame className="text-cyan-500" />
              <span>Explorar Nexus</span>
            </h2>
            <div className="flex bg-white/5 p-1 rounded-xl">
              <button className="p-2 bg-white/10 rounded-lg"><LayoutGrid size={18} /></button>
              <button className="p-2 opacity-50"><Clock size={18} /></button>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[...Array(8)].map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {filteredDownloads.map(download => (
                <DownloadCard key={download.id} download={download} />
              ))}
              {filteredDownloads.length === 0 && (
                <div className="col-span-full py-20 text-center text-white/30 italic">
                  Nenhum arquivo encontrado para sua busca.
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {/* Ad Social Bar */}
      <div className="fixed bottom-6 right-6 z-40">
        <AdPlaceholder type="social" />
      </div>
    </div>
  );
}
