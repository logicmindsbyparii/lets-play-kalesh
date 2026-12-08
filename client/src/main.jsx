import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { BRAND } from './config/site.js';
import App from './App.jsx';

// Single source of truth for the brand red (Tailwind utilities read this variable).
document.documentElement.style.setProperty('--color-kred', BRAND.red);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
