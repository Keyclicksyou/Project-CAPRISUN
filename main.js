const { app, BrowserWindow, screen } = require('electron')

const createWindow = () => { // 

  const primaryDisplay = screen.getPrimaryDisplay()

  
  const win = new BrowserWindow({
    width: primaryDisplay.workAreaSize,
    height: primaryDisplay.workAreaSize,
    transparent: true,
    alwaysOnTop: true,
    frame: false
  })

  win.setIgnoreMouseEvents(true)
  win.loadFile('index.html')
}



app.whenReady().then(() => {
  createWindow()
})


app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})