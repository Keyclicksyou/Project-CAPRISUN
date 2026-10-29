const {contextBridge, ipcRenderer} = require('electron')

// on content loads, this will make the mouse ignore the window unless specific elements are clicked. loops for each element with the class
window.addEventListener('DOMContentLoaded', () => {
  const elements = document.querySelectorAll('.clickThroughElement').forEach(element => {
    element.addEventListener('mouseenter', () => {
    ipcRenderer.send('set-ignore-mouse-events', false)
  })
  element.addEventListener('mouseleave', () => {
    ipcRenderer.send('set-ignore-mouse-events', true, {forward: true}) 
  })
  })
})

 // Send a request to the main process to generate Capri's response
contextBridge.exposeInMainWorld('electronAPI', {
  speakToCapri: (data) => ipcRenderer.invoke('capri:speak', data)
})