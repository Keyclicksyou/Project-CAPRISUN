const  Anthropic  = require("@anthropic-ai/sdk") // importing claude api
const { app, BrowserWindow, screen, ipcMain } = require('electron') // import electron
const path = require('node:path') // import path for ipc interactions
const  { readFileSync }  = require('fs') // reading capri's character sheet

require("dotenv").config() // importing dot env to read api key

const capriSheet = readFileSync('./capri.md', 'utf-8') // creating capri sheet into a variable

const caprisun = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY // initialising api key woth anthropic
}) 


const createWindow = () => { // 

  const primaryDisplay = screen.getPrimaryDisplay() 


  const win = new BrowserWindow({
    webPreferences: {
    preload: path.join(__dirname, 'preload.js') // allows the use of preload js for preload scripts
  },
    width: primaryDisplay.workAreaSize.width,
    height: primaryDisplay.workAreaSize.height,
    transparent: true,
    alwaysOnTop: true,
    frame: false // attributes to ensure window is invisible and independent of the desktop
  })


  //win.webContents.openDevTools({ mode: 'detach' })
  win.setIgnoreMouseEvents(true, {forward: true})
  win.loadFile('index.html') // loads index html
}



app.whenReady().then(() => {

  ipcMain.handle('capri:speak', async () => { // speak function to make a api request to make capri talk
    const message = await caprisun.messages.create({
        model: "claude-haiku-4-5",
        max_tokens: 300,
        system: capriSheet, // uses the capri character sheet
        messages: [
            {
                role: "user",
                content: "The user has annoyingly clicked you on their laptop with their mouse with playful intentions"
            }
        ]
    });


// Extract all text blocks from Claude's response and combine them into one string
     return message.content
    .filter(block => block.type === "text")
    .map(block => block.text)
    .join("");
  })


  ipcMain.on('set-ignore-mouse-events', (event, ignore, options) => { // communicates with the ipc renderer function to set mouse ignore events on designated elements
  const win = BrowserWindow.fromWebContents(event.sender)
  //console.log('ignore =', ignore)
  win.setIgnoreMouseEvents(ignore, options)
})

  createWindow()
})


app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})