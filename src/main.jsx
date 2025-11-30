import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';   // ADD
import App from './App.jsx';
import './index.css';
import { PerformanceProvider } from './context/PerformanceContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <PerformanceProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </PerformanceProvider>
  </React.StrictMode>
);