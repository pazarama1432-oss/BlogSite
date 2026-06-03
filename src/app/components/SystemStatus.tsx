import { useEffect, useState } from 'react';
import { Alert, AlertDescription } from '../ui/alert';
import { CheckCircle2, AlertCircle, Loader } from 'lucide-react';

export const SystemStatus = () => {
  const [status, setStatus] = useState<{
    frontend: boolean;
    backend: boolean;
    csrf: boolean;
    cache: boolean;
  }>({
    frontend: true,
    backend: false,
    csrf: false,
    cache: false,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const healthResponse = await fetch('http://localhost:5000/api/health', {
          mode: 'cors',
        });

        let csrfToken: string | null = null;
        let cacheHeader: string | null = null;

        if (healthResponse.ok) {
          csrfToken = healthResponse.headers.get('X-CSRF-Token');

          try {
            const cacheResponse = await fetch(
              'http://localhost:5000/api/health?cacheTtl=300000',
              { mode: 'cors' }
            );
            cacheHeader = cacheResponse.headers.get('X-Cache');
          } catch (cacheError) {
            console.warn('Cache health check failed:', cacheError);
          }
        }

        setStatus({
          frontend: true,
          backend: healthResponse.ok,
          csrf: !!csrfToken,
          cache: cacheHeader === 'MISS' || cacheHeader === 'HIT',
        });
      } catch (error) {
        console.warn('Backend unreachable:', error);
        setStatus({
          frontend: true,
          backend: false,
          csrf: false,
          cache: false,
        });
      } finally {
        setLoading(false);
      }
    };

    checkStatus();
  }, []);

  const statusItems = [
    { name: 'Frontend', status: status.frontend },
    { name: 'Backend (Express)', status: status.backend },
    { name: 'CSRF Protection', status: status.csrf },
    { name: 'Response Cache', status: status.cache },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center p-4">
        <Loader className="w-5 h-5 animate-spin text-blue-500" />
        <span className="ml-2 text-sm text-gray-600">System status checking...</span>
      </div>
    );
  }

  const allReady = statusItems.every(item => item.status);

  return (
    <div className="space-y-3">
      {allReady ? (
        <Alert className="bg-green-50 border-green-200">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            🎉 Tüm sistemler çalışıyor! Cache ve CSRF başarıyla entegre edildi.
          </AlertDescription>
        </Alert>
      ) : (
        <Alert className="bg-yellow-50 border-yellow-200">
          <AlertCircle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800">
            ⚠️ Bazı sistem bileşenleri hazır değil. Kontrol listeyi aşağıda gör.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 p-3 bg-gray-50 rounded-lg text-sm">
        {statusItems.map(item => (
          <div key={item.name} className="flex items-center gap-2">
            {item.status ? (
              <CheckCircle2 className="w-4 h-4 text-green-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600" />
            )}
            <span className={item.status ? 'text-green-700' : 'text-red-700'}>
              {item.name}
            </span>
          </div>
        ))}
      </div>

      {!allReady && (
        <div className="p-3 bg-blue-50 rounded-lg text-sm text-blue-800 space-y-1">
          <p className="font-semibold">Setup gereken adımlar:</p>
          <ol className="list-decimal list-inside space-y-1 text-xs">
            {!status.backend && (
                <li>Backend başlat: <code className="bg-white px-1 rounded">npm run dev:backend</code></li>
            )}
            {status.backend && !status.csrf && (
              <li>
                CSRF token header eksik. Backend `/api/health` isteğini ve `X-CSRF-Token` header'ını kontrol et.
              </li>
            )}
            {status.backend && !status.cache && (
              <li>
                Cache yanıtı gelmiyor. `/api/health?cacheTtl=300000` isteğini tekrar dene.
              </li>
            )}
            <li>Daha fazla info için <code className="bg-white px-1 rounded">README_INTEGRATION.md</code> oku</li>
          </ol>
        </div>
      )}
    </div>
  );
};

export default SystemStatus;
