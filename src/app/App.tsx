import { RouterProvider } from 'react-router';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { router } from './routes';
import { AuthProvider } from './context/AuthContext';
import { TwoFactorProvider } from './context/TwoFactorContext';
import { GOOGLE_CLIENT_ID } from './lib/googleAuth';



function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AuthProvider>
        <TwoFactorProvider>
          <RouterProvider router={router} />
        </TwoFactorProvider>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
