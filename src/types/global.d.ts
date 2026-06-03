// Global type declarations to silence imports for non-TS modules
declare module 'react-dom/client';
declare module '*.css';
declare module '*.scss';
/// <reference types="vite/client" />

declare module '*.svg' {
  const content: string;
  export default content;
}

declare module 'jsonwebtoken';

declare module 'react-google-recaptcha';

declare global {
  interface ImportMetaEnv {
    readonly VITE_API_URL: string;
    readonly [key: string]: string | undefined;
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}
