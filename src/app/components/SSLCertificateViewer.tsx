import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Shield, Download, RefreshCw, AlertCircle, CheckCircle } from "lucide-react";
import { Button } from "./ui/button";
import { toast } from "sonner";

export interface CertificateData {
  subject: string;
  issuer: string;
  validFrom: string;
  validTo: string;
  serialNumber: string;
  publicKeyLength: number;
  signatureAlgorithm: string;
  isValid: boolean;
  daysUntilExpiry: number;
  status: string;
}

export function SSLCertificateViewer() {
  const [certificateData, setCertificateData] = useState<CertificateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCertificateInfo = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/ssl/certificate');
      if (!response.ok) {
        throw new Error('Sertifika bilgisi alınamadı');
      }
      const data = await response.json();
      setCertificateData(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Sertifika bilgisi alınırken hata oluştu');
      toast.error('Sertifika bilgisi alınamadı');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificateInfo();
  }, []);

  const handleDownload = async () => {
    try {
      const response = await fetch('/api/ssl/certificate/download');
      if (!response.ok) {
        throw new Error('Sertifika dosyası indirilemedi');
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'sertifika.cer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Sertifika indirildi');
    } catch (err: any) {
      toast.error('Sertifika indirilemedi');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Sertifika bilgisi yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error || !certificateData) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-red-50 border border-red-200 rounded-lg p-6"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="text-lg font-semibold text-red-900">Sertifika Hatası</h3>
            <p className="text-red-700 mt-2">{error || 'Sertifika bulunamadı'}</p>
            <Button
              onClick={fetchCertificateInfo}
              variant="outline"
              size="sm"
              className="mt-4"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Yeniden Dene
            </Button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Status Card */}
      <div className={`rounded-lg p-6 border-2 ${
        certificateData.isValid
          ? 'bg-green-50 border-green-200'
          : 'bg-red-50 border-red-200'
      }`}>
        <div className="flex items-center gap-3">
          {certificateData.isValid ? (
            <>
              <CheckCircle className="w-6 h-6 text-green-600" />
              <div>
                <h3 className="text-lg font-semibold text-green-900">Sertifika Geçerli</h3>
                <p className="text-green-700 text-sm">
                  {certificateData.daysUntilExpiry} gün geçerlidir
                </p>
              </div>
            </>
          ) : (
            <>
              <AlertCircle className="w-6 h-6 text-red-600" />
              <div>
                <h3 className="text-lg font-semibold text-red-900">Sertifika Geçersiz</h3>
                <p className="text-red-700 text-sm">Süresi dolmuş</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Certificate Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Subject */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-blue-600" />
            <h4 className="font-semibold text-sm text-gray-900">Konu (Subject)</h4>
          </div>
          <p className="text-sm text-gray-600 break-all font-mono">{certificateData.subject}</p>
        </div>

        {/* Issuer */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h4 className="font-semibold text-sm text-gray-900 mb-2">İhraçcı (Issuer)</h4>
          <p className="text-sm text-gray-600 break-all font-mono">{certificateData.issuer}</p>
        </div>

        {/* Valid From */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h4 className="font-semibold text-sm text-gray-900 mb-2">Geçerlilik Başlangıcı</h4>
          <p className="text-sm text-gray-600">{certificateData.validFrom}</p>
        </div>

        {/* Valid To */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h4 className="font-semibold text-sm text-gray-900 mb-2">Geçerlilik Sonu</h4>
          <p className="text-sm text-gray-600">{certificateData.validTo}</p>
        </div>

        {/* Serial Number */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h4 className="font-semibold text-sm text-gray-900 mb-2">Seri Numarası</h4>
          <p className="text-xs text-gray-600 break-all font-mono">{certificateData.serialNumber}</p>
        </div>

        {/* Public Key Length */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h4 className="font-semibold text-sm text-gray-900 mb-2">Açık Anahtar Uzunluğu</h4>
          <p className="text-sm text-gray-600">{certificateData.publicKeyLength} bits</p>
        </div>

        {/* Signature Algorithm */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h4 className="font-semibold text-sm text-gray-900 mb-2">İmza Algoritması</h4>
          <p className="text-sm text-gray-600">{certificateData.signatureAlgorithm}</p>
        </div>

        {/* Days Until Expiry */}
        <div className={`rounded-lg border p-4 ${
          certificateData.daysUntilExpiry > 365
            ? 'bg-blue-50 border-blue-200'
            : certificateData.daysUntilExpiry > 30
            ? 'bg-yellow-50 border-yellow-200'
            : 'bg-red-50 border-red-200'
        }`}>
          <h4 className="font-semibold text-sm text-gray-900 mb-2">Kalan Gün Sayısı</h4>
          <p className={`text-sm font-bold ${
            certificateData.daysUntilExpiry > 365
              ? 'text-blue-700'
              : certificateData.daysUntilExpiry > 30
              ? 'text-yellow-700'
              : 'text-red-700'
          }`}>{certificateData.daysUntilExpiry} gün</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          onClick={handleDownload}
          className="gap-2"
        >
          <Download className="w-4 h-4" />
          Sertifikayı İndir
        </Button>
        <Button
          onClick={fetchCertificateInfo}
          variant="outline"
          className="gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Yenile
        </Button>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-semibold text-sm text-blue-900 mb-2">ℹ️ SSL Sertifikası Bilgisi</h4>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• Bu sertifika localhost için başarıyla yapılandırılmıştır</li>
          <li>• Self-signed sertifikat - üretim ortamında yetkilendirilmiş sertifika kullanın</li>
          <li>• Sertifika dosyası: /public/sertifika.cer</li>
          <li>• Sertifika güvenliğiniz için şifreleme sağlar</li>
        </ul>
      </div>
    </motion.div>
  );
}
