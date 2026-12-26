import { contextBridge, ipcRenderer } from 'electron'
import type { ButterflyApi } from './api'

const api: ButterflyApi = {
  getConfig: () => ipcRenderer.invoke('config'),
  synthesize: text => ipcRenderer.invoke('synthesize', text),
  hide: () => ipcRenderer.send('hide'),
  show: () => ipcRenderer.send('show'),
  openCablePage: () => ipcRenderer.send('open-cable-page')
}

contextBridge.exposeInMainWorld('butterfly', api)
