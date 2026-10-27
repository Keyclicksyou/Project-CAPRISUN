const { app, BrowserWindow, screen, ipcMain } = require('electron')

const path = require('node:path')


const createWindow = () => { // 

  const primaryDisplay = screen.getPrimaryDisplay()


  const win = new BrowserWindow({
    webPreferences: {
    preload: path.join(__dirname, 'preload.js')
  },
    width: primaryDisplay.workAreaSize.width,
    height: primaryDisplay.workAreaSize.height,
    transparent: true,
    alwaysOnTop: true,
    frame: false
  })



  win.setIgnoreMouseEvents(true, {forward: true})
  win.loadFile('index.html')
}

ipcMain.on('set-ignore-mouse-events', (event, ignore, options) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  console.log('ignore =', ignore)
  win.setIgnoreMouseEvents(ignore, options)
})

app.whenReady().then(() => {
  createWindow()
})


app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})