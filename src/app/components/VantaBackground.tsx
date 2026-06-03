import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    VANTA?: any;
    THREE?: any;
  }
}

interface VantaBackgroundProps {
  className?: string;
  children?: React.ReactNode;
}

export function VantaBackground({ className = '', children }: VantaBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const vantaRef = useRef<any>(null);

  useEffect(() => {
    const loadVanta = async () => {
      // Three.js'i yükle
      const threeScript = document.createElement('script');
      threeScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
      threeScript.onload = () => {
        // Vanta'yı yükle
        const vantaScript = document.createElement('script');
        vantaScript.src = 'https://cdn.jsdelivr.net/npm/vanta@latest/dist/vanta.net.min.js';
        vantaScript.onload = () => {
          if (containerRef.current && window.VANTA) {
            // Önceki effect'i temizle
            if (vantaRef.current) {
              vantaRef.current.destroy();
            }

            // Vanta Net effect'i oluştur
            vantaRef.current = window.VANTA.NET({
              el: containerRef.current,
              mouseControls: true,
              touchControls: true,
              gyroControls: false,
              minHeight: 200.0,
              minWidth: 200.0,
              scale: 1.0,
              scaleMobile: 1.0,
              color: 0x00ffff,
              backgroundColor: 0x0a0e27,
              points: 5.0,
              maxDistance: 20.0,
              spacing: 15.0,
            });
          }
        };
        document.body.appendChild(vantaScript);
      };
      document.body.appendChild(threeScript);
    };

    loadVanta();

    return () => {
      if (vantaRef.current) {
        vantaRef.current.destroy();
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative w-full min-h-screen overflow-hidden ${className}`}
      style={{ position: 'relative', backgroundColor: '#0a0e27' }}
    >
      {children && (
        <div className="relative z-10">
          {children}
        </div>
      )}
    </div>
  );
}
