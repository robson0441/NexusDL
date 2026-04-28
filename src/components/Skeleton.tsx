import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={`animate-pulse bg-white/5 rounded-lg ${className}`} />
  );
};

export const CardSkeleton: React.FC = () => {
  return (
    <div className="bg-[#151619] rounded-2xl overflow-hidden border border-white/5 p-5">
      <Skeleton className="aspect-[16/9] w-full mb-4" />
      <Skeleton className="h-6 w-3/4 mb-2" />
      <Skeleton className="h-4 w-full mb-1" />
      <Skeleton className="h-4 w-2/3 mb-6" />
      <Skeleton className="h-12 w-full rounded-xl" />
    </div>
  );
};
