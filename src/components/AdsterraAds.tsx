import { useEffect } from 'react';

interface AdsterraConfig {
  atOptions?: any;
  key: string;
  format?: string;
  height?: number;
  width?: number;
  params?: any;
}

export const AdsterraScript = ({ adKey }: { adKey: string }) => {
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = `//www.highperformanceformat.com/${adKey}/invoke.js`;
    script.async = true;
    
    // Para alguns formatos específicos como banners 300x250
    // eles precisam de um container ou variável global
    
    document.body.appendChild(script);

    return () => {
      // Limpeza opcional se necessário
    };
  }, [adKey]);

  return null;
};

export const AdsterraBanner = ({ adKey, width, height }: { adKey: string, width: number, height: number }) => {
  const containerId = `ad-container-${adKey}`;

  useEffect(() => {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Limpa o container
    container.innerHTML = '';

    // Define atOptions no escopo global (window) antes de carregar o script de invoke
    (window as any).atOptions = {
      'key' : adKey,
      'format' : 'iframe',
      'height' : height,
      'width' : width,
      'params' : {}
    };

    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = `//www.highperformanceformat.com/${adKey}/invoke.js`;
    
    container.appendChild(script);

    return () => {
      // Limpeza se for necessário
    };
  }, [adKey, width, height]);

  return (
    <div className="flex flex-col items-center">
      <div 
        id={containerId} 
        className="flex justify-center my-4 overflow-hidden min-h-[50px] bg-white/5 rounded-lg"
        style={{ width: width ? `${width}px` : '100%', height: height ? `${height}px` : 'auto' }}
      />
      {window.location.hostname.includes('ais-dev') && (
        <span className="text-[10px] text-white/20 mb-4 px-2 py-1 border border-white/5 rounded italic">
          Nota: Anúncios Adsterra podem não carregar em domínios de "preview". Teste no seu domínio final.
        </span>
      )}
    </div>
  );
};
