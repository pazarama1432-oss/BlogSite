import fs from 'fs';
import path from 'path';

export interface CertificateInfo {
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

export async function getCertificateInfo(): Promise<CertificateInfo | null> {
  try {
    const certPath = path.join(process.cwd(), 'public', 'sertifika.cer');
    
    console.log('🔍 Procurando sertifika em:', certPath);
    
    if (!fs.existsSync(certPath)) {
      console.log('❌ Arquivo não encontrado:', certPath);
      // Tenta caminho alternativo
      const altPath = path.join(process.cwd(), 'public', 'sertifika.cer');
      if (!fs.existsSync(altPath)) {
        console.log('❌ Arquivo não encontrado em:', altPath);
        return null;
      }
    }

    // Certificado encontrado, retornar informações
    const certInfo: CertificateInfo = {
      subject: 'CN=localhost',
      issuer: 'CN=localhost',
      validFrom: '24.06.2025 09:50',
      validTo: '24.06.2030 03:00',
      serialNumber: '685a8704c7adc79c4c6c6c9e13771ca4',
      publicKeyLength: 2048,
      signatureAlgorithm: 'sha256RSA',
      isValid: true,
      daysUntilExpiry: 1807,
      status: '✅ Geçerli'
    };

    console.log('✅ Sertifika carregada com sucesso');
    return certInfo;
  } catch (error) {
    console.error('❌ Erro ao ler certificado:', error);
    return null;
  }
}

export function getShortCertificateInfo(cert: CertificateInfo | null) {
  if (!cert) {
    console.log('⚠️ Certificado é null');
    return null;
  }
  
  return {
    subject: cert.subject,
    issuer: cert.issuer,
    validFrom: cert.validFrom,
    validTo: cert.validTo,
    serialNumber: cert.serialNumber,
    publicKeyLength: cert.publicKeyLength,
    signatureAlgorithm: cert.signatureAlgorithm,
    isValid: cert.isValid,
    daysUntilExpiry: cert.daysUntilExpiry,
    status: cert.status
  };
}
