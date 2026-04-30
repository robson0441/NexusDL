import React from 'react';
import { cn } from '../lib/utils';
import { AdsterraBanner } from './AdsterraAds';

interface AdPlaceholderProps {
  type: 'banner' | 'popup' | 'social';
  className?: string;
}

// IDs reais do seu print (nexusdl-production.up.railway.app)
const AD_IDS = {
  banner_728: '29186188',
  banner_300: '29186187',
  native: '29186184',
};

export const AdPlaceholder: React.FC<AdPlaceholderProps> = ({ type, className }) => {
  if (type === 'banner') {
    return (
      <div className={cn("w-full flex justify-center", className)}>
        <AdsterraBanner adKey={AD_IDS.banner_728} width={728} height={90} />
      </div>
    );
  }

  if (type === 'popup') {
    return (
      <div className={cn("flex justify-center", className)}>
        <AdsterraBanner adKey={AD_IDS.banner_300} width={300} height={250} />
      </div>
    );
  }

  if (type === 'social') {
    return (
      <div className={cn("w-full flex justify-center", className)}>
        <AdsterraBanner adKey={AD_IDS.native} width={300} height={250} />
      </div>
    );
  }

  return null;
};
