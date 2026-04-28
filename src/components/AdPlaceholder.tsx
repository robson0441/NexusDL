import React from 'react';
import { motion } from 'motion/react';

interface AdPlaceholderProps {
  type: 'banner' | 'popup' | 'social';
  className?: string;
}

/**
 * Componente para espaços de anúncios da Adsterra.
 * Para integração real, substitua os placeholders pelo código <script> fornecido pela Adsterra.
 * Exemplo: 
 * useEffect(() => {
 *   const script = document.createElement('script');
 *   script.src = "//www.highperformanceformat.com/...";
 *   document.head.appendChild(script);
 * }, []);
 */
export const AdPlaceholder: React.FC<AdPlaceholderProps> = ({ type, className }) => {
  return (
    <div 
      className={cn(
        "bg-white/5 border border-dashed border-white/20 rounded-lg flex items-center justify-center text-white/30 text-xs font-mono uppercase tracking-widest overflow-hidden relative group",
        type === 'banner' && "w-full h-[90px]",
        type === 'popup' && "w-[300px] h-[250px]",
        type === 'social' && "w-[120px] h-[40px]",
        className
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <span>Adsterra {type} Ad</span>
    </div>
  );
};

import { cn } from '../lib/utils';
