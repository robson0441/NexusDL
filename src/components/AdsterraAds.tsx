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

    // Limpa o container antes de adicionar
    container.innerHTML = '';

    const atOptionsScript = document.createElement('script');
    atOptionsScript.type = 'text/javascript';
    atOptionsScript.text = `
      atOptions = {
        'key' : '${adKey}',
        'format' : 'iframe',
        'height' : ${height},
        'width' : ${width},
        'params' : {}
      };
    `;
    container.appendChild(atOptionsScript);

    const invokeScript = document.createElement('script');
    invokeScript.type = 'text/javascript';
    invokeScript.src = `//www.highperformanceformat.com/${adKey}/invoke.js`;
    container.appendChild(invokeScript);
  }, [adKey, width, height]);

  return (
    <div 
      id={containerId} 
      className="flex justify-center my-4 overflow-hidden min-h-[50px] bg-white/5 rounded-lg"
      style={{ width: width ? `${width}px` : '100%', height: height ? `${height}px` : 'auto' }}
    />
  );
};
