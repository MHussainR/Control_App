import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { ThemeProvider } from './context/ThemeContext';
import { ErrorBoundary } from './ui/components/ErrorBoundary';
import { ElectronGuard } from './ui/components/ElectronGuard';
import './styles/global.css';
import 'katex/dist/katex.min.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
    <ElectronGuard>
      <HashRouter>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </HashRouter>
    </ElectronGuard>
    </ErrorBoundary>
  </React.StrictMode>,
);
