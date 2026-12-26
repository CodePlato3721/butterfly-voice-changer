import fs from 'node:fs'
import { app, BrowserWindow, Menu, Tray, dialog, globalShortcut, ipcMain, screen, session, shell } from 'electron'
import path from 'node:path'
import type { AppConfig } from './api'
import { createTts } from './tts'
import type { Tts } from './tts/types'

const ENV_FILE = path.join(__dirname, '..', '.env')
if (fs.existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE)

const HOTKEY = 'Control+Shift+Space'
const OUTPUT_DEVICE = process.env.BUTTERFLY_OUTPUT_DEVICE || 'CABLE Input'
const VB_CABLE_URL = 'https://vb-audio.com/Cable/'
const MAX_TEXT_LENGTH = 500

// Assigned once the app is ready.
let win: BrowserWindow
let tray: Tray
let tts: Tts

function showInput() {
  const { workArea } = screen.getDisplayNearestPoint(screen.getCursorScreenPoint())
  const [width, height] = win.getSize()
  win.setPosition(
    Math.round(workArea.x + (workArea.width - width) / 2),
    Math.round(workArea.y + workArea.height * 0.75 - height / 2)
  )
  win.show()
  win.focus()
}

function toggleInput() {
  if (win.isVisible()) win.hide()
  else showInput()
}

function createWindow() {
  win = new BrowserWindow({
    width: 640,
    height: 110,
    show: false,
    frame: false,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    backgroundColor: '#1b1b22',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      autoplayPolicy: 'no-user-gesture-required',
      // Speech keeps playing after the window hides.
      backgroundThrottling: false
    }
  })
  win.setAlwaysOnTop(true, 'screen-saver')
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  win.webContents.on('will-navigate', event => event.preventDefault())
  win.once('ready-to-show', showInput)
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'))
}

async function createTray() {
  tray = new Tray(await app.getFileIcon(process.execPath))
  tray.setToolTip(`Butterfly Voice Changer (${HOTKEY})`)
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: '打开输入框', click: showInput },
    { label: '退出', click: () => app.quit() }
  ]))
  tray.on('click', showInput)
}

ipcMain.handle('config', (): AppConfig => ({ voice: tts.label, hotkey: HOTKEY, outputDevice: OUTPUT_DEVICE, maxTextLength: MAX_TEXT_LENGTH }))
ipcMain.handle('synthesize', (_event, text: unknown) => {
  if (typeof text !== 'string' || !text.trim() || text.length > MAX_TEXT_LENGTH) throw new Error('Invalid text')
  return tts.synthesize(text)
})
ipcMain.on('hide', () => win.hide())
// If the window is already open, don't move it or steal focus from the game.
ipcMain.on('show', () => { if (!win.isVisible()) showInput() })
ipcMain.on('open-cable-page', () => shell.openExternal(VB_CABLE_URL))

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => { if (win) showInput() })
  app.whenReady().then(async () => {
    // Device labels are only exposed to pages that hold the media permission.
    const allowed = new Set<string>(['media', 'speaker-selection'])
    session.defaultSession.setPermissionCheckHandler((_wc, permission) => allowed.has(permission))
    session.defaultSession.setPermissionRequestHandler((_wc, permission, done) => done(allowed.has(permission)))

    tts = createTts()
    createWindow()
    await createTray()
    if (!globalShortcut.register(HOTKEY, toggleInput)) {
      dialog.showErrorBox('热键注册失败', `${HOTKEY} 已被其他程序占用，可以从托盘图标打开输入框。`)
    }
  })
  app.on('will-quit', () => {
    globalShortcut.unregisterAll()
    tts?.dispose()
  })
}
