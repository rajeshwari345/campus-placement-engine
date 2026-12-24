import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ClerkProvider } from '@clerk/react';
import App from './App.jsx';
import { AuthProvider, CLERK_PUBLISHABLE_KEY, isClerkKeyConfigured } from './context/AuthContext.jsx';
import './index.css';

const AppTree = (
  <BrowserRouter>
    <AuthProvider>
      <App />
    </AuthProvider>
  </BrowserRouter>
);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isClerkKeyConfigured ? (
      <ClerkProvider
        publishableKey={CLERK_PUBLISHABLE_KEY}
        afterSignOutUrl="/"
        appearance={{
          variables: {
            colorPrimary: '#4f46e5',
            borderRadius: '0.75rem',
          },
        }}
      >
        {AppTree}
      </ClerkProvider>
    ) : (
      AppTree
    )}
  </React.StrictMode>
);
