import React from 'react';
import { motion } from 'motion/react';
import { Download as DownloadIcon, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Download } from '../types';
import { cn } from '../lib/utils';

interface DownloadCardProps {
  download: Download;
}

export const DownloadCard: React.FC<DownloadCardProps> = ({ download }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="group relative bg-[#151619] rounded-2xl overflow-hidden border border-white/5 hover:border-white/20 transition-all flex flex-col"
    >
      <Link to={`/download/${download.id}`} className="block aspect-[16/9] overflow-hidden relative">
        <img 
          src={download.imageUrl || 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?q=80&w=1000'} 
          alt={download.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
        <div className="absolute bottom-4 left-4 right-4">
          <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 bg-cyan-400/10 px-2 py-0.5 rounded">
            Featured
          </span>
        </div>
      </Link>
      
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-lg text-white group-hover:text-cyan-400 transition-colors line-clamp-1">
            {download.title}
          </h3>
          <span className="flex items-center gap-1 text-[11px] font-mono text-white/40">
            <DownloadIcon size={12} />
            {download.clickCount || 0}
          </span>
        </div>
        
        <p className="text-sm text-white/50 line-clamp-2 mb-6 flex-1">
          {download.description}
        </p>
        
        <Link 
          to={`/download/${download.id}`}
          className="w-full bg-white/5 hover:bg-cyan-500 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 group/btn"
        >
          <span>Acessar</span>
          <ArrowRight size={18} className="transition-transform group-hover/btn:translate-x-1" />
        </Link>
      </div>
    </motion.div>
  );
};
