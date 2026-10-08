const path = require('path');
const { app, BrowserWindow } = require('electron');

app.whenReady().then(() => {
  const win = new BrowserWindow({
    show: false,
    webPreferences: {
      preload: path.join(__dirname, '../dist-electron/electron/preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  win.loadURL('data:text/html,<html><body>test</body></html>');

  win.webContents.on('did-finish-load', async () => {
    try {
      const result = await win.webContents.executeJavaScript(
        'typeof window.api === "object" && window.api !== null && typeof window.api.courses?.list === "function"',
      );
      if (result) {
        console.log('preload bridge: OK (window.api.courses.list available)');
        app.exit(0);
      } else {
        console.error('preload bridge: FAIL (window.api missing or incomplete)');
        app.exit(1);
      }
    } catch (err) {
      console.error('preload bridge: FAIL', err.message);
      app.exit(1);
    }
  });
});
