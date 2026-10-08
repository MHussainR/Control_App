import { ReactNode } from 'react';

export function ElectronGuard({ children }: { children: ReactNode }) {
  if (typeof window !== 'undefined' && window.api) {
    return <>{children}</>;
  }

  const inElectron = typeof navigator !== 'undefined' && navigator.userAgent.includes('Electron');

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: 32,
      background: '#0f1117',
      color: '#e8eaef',
      fontFamily: 'system-ui, sans-serif',
    }}>
      <div style={{ maxWidth: 480, textAlign: 'center' }}>
        <h1 style={{ fontSize: 22, marginBottom: 12 }}>Master&apos;s OS</h1>
        {inElectron ? (
          <>
            <p style={{ color: '#9aa3b5', lineHeight: 1.6, marginBottom: 20 }}>
              The Electron preload bridge failed to load. Rebuild and restart:
            </p>
            <code style={{
              display: 'block',
              background: '#1e2230',
              padding: '12px 16px',
              borderRadius: 6,
              fontSize: 14,
              textAlign: 'left',
            }}>
              npm run build:electron && npm run electron:dev
            </code>
          </>
        ) : (
          <>
            <p style={{ color: '#9aa3b5', lineHeight: 1.6, marginBottom: 20 }}>
              This UI must run inside the Electron desktop app, not a web browser.
            </p>
            <code style={{
              display: 'block',
              background: '#1e2230',
              padding: '12px 16px',
              borderRadius: 6,
              fontSize: 14,
              textAlign: 'left',
            }}>
              npm run electron:dev
            </code>
            <p style={{ color: '#6b7280', fontSize: 13, marginTop: 16 }}>
              Do not open <strong>http://localhost:5173</strong> directly in Firefox or Chrome.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
