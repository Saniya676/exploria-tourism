import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';

import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { SavedProvider } from './context/SavedContext';
import { UIProvider } from './context/UIContext';
import { CompareProvider } from './context/CompareContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <UIProvider>
        <ToastProvider>
          <AuthProvider>
            <SavedProvider>
              <CompareProvider>
                <App />
              </CompareProvider>
            </SavedProvider>
          </AuthProvider>
        </ToastProvider>
      </UIProvider>
    </BrowserRouter>
  </React.StrictMode>
);
