const { app, BrowserWindow, Menu, ipcMain, shell, clipboard, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

const dataFolder = (name) => path.join(app.getPath('appData'), name);
if (!fs.existsSync(dataFolder('Entropy'))) {
  const earlier = ['A', 'Hopia', 'Data Differentiator', 'contribution-differentiator-pro'].find((name) => fs.existsSync(dataFolder(name)));
  if (earlier) app.setPath('userData', dataFolder(earlier));
}

let win;

// Stale graphics and code caches from an older build can leave the window blank, so they are cleared once per version.
const clearStaleCaches = () => {
  const marker = path.join(app.getPath('userData'), 'cache-version.txt');
  let previous = '';
  try { previous = fs.readFileSync(marker, 'utf8'); } catch { /* first run */ }
  if (previous === app.getVersion()) return;
  for (const name of ['GPUCache', 'Code Cache', 'DawnCache', 'GrShaderCache', 'ShaderCache']) {
    try { fs.rmSync(path.join(app.getPath('userData'), name), { recursive: true, force: true }); } catch { /* cache only */ }
  }
  try { fs.mkdirSync(app.getPath('userData'), { recursive: true }); fs.writeFileSync(marker, app.getVersion()); } catch { /* try again next start */ }
};
clearStaleCaches();

const logFile = () => path.join(app.getPath('userData'), 'entropy-log.txt');
const writeLog = (text) => {
  try { fs.appendFileSync(logFile(), `${new Date().toISOString()} ${text}\n`); } catch { /* logging is best effort */ }
};

// Only real web links are ever handed to the user's default browser.
const isWebUrl = (url) => /^https?:\/\//i.test(url);
const openInBrowser = (url) => { if (isWebUrl(url)) shell.openExternal(url); };

function createWindow() {
  win = new BrowserWindow({
    width: 1300,
    height: 850,
    minWidth: 900,
    minHeight: 600,
    frame: false,
    show: false,
    icon: path.join(__dirname, '..', 'build', 'icon-512.png'),
    backgroundColor: '#0b1220',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      v8CacheOptions: 'bypassHeatCheck',
      preload: path.join(__dirname, 'preload.cjs')
    }
  });
  Menu.setApplicationMenu(null);
  win.once('ready-to-show', () => {
    win.maximize();
    win.show();
  });
  win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  win.webContents.on('did-fail-load', (_e, code, description, url) => writeLog(`load failed ${code} ${description} ${url}`));
  win.webContents.on('render-process-gone', (_e, details) => writeLog(`renderer gone: ${details.reason} (${details.exitCode})`));
  win.webContents.on('preload-error', (_e, file, error) => writeLog(`preload error in ${file}: ${error && error.message}`));
  win.webContents.on('console-message', (_e, level, message, line, source) => { if (level >= 2) writeLog(`${message} (${source}:${line})`); });

  win.webContents.setWindowOpenHandler(({ url }) => {
    openInBrowser(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (event, url) => {
    if (isWebUrl(url)) {
      event.preventDefault();
      openInBrowser(url);
    }
  });

  win.webContents.on('context-menu', (_event, params) => {
    const { isEditable, selectionText, editFlags } = params;
    const hasSelection = selectionText.trim().length > 0;
    const items = [];
    if (isEditable) {
      items.push(
        { role: 'cut', enabled: editFlags.canCut },
        { role: 'copy', enabled: editFlags.canCopy },
        { role: 'paste', enabled: editFlags.canPaste }
      );
    } else if (hasSelection) {
      items.push({ role: 'copy' });
    }
    if (items.length) items.push({ type: 'separator' });
    items.push(
      { role: 'selectAll', label: 'Select all' },
      { label: 'Copy all text on this screen', accelerator: 'CmdOrCtrl+Shift+C', click: () => win.webContents.send('app:copy-screen') }
    );
    Menu.buildFromTemplate(items).popup({ window: win });
  });

  const sendState = () => win && !win.isDestroyed() &&
    win.webContents.send('window:maximized', win.isMaximized());
  win.on('maximize', sendState);
  win.on('unmaximize', sendState);
  win.webContents.on('did-finish-load', sendState);
}

ipcMain.on('window:minimize', () => win && win.minimize());
ipcMain.on('window:toggle-maximize', () => {
  if (!win) return;
  win.isMaximized() ? win.unmaximize() : win.maximize();
});
ipcMain.on('window:close', () => win && win.close());
ipcMain.on('app:open-external', (_e, url) => openInBrowser(String(url)));
ipcMain.on('app:copy-text', (_e, text) => clipboard.writeText(String(text)));

ipcMain.handle('app:save-file', async (_e, name, data) => {
  const fileName = path.basename(String(name)).replace(/[<>:"/\\|?*]+/g, '_') || 'Export';
  const ext = path.extname(fileName).slice(1);
  const { canceled, filePath } = await dialog.showSaveDialog(win, {
    defaultPath: path.join(app.getPath('downloads'), fileName),
    filters: ext ? [{ name: ext.toUpperCase(), extensions: [ext] }] : []
  });
  if (canceled || !filePath) return false;
  await fs.promises.writeFile(filePath, Buffer.from(data));
  return true;
});

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(createWindow);
}
app.on('window-all-closed', () => app.quit());
