const  Anthropic  = require("@anthropic-ai/sdk") // importing claude api
const { app, BrowserWindow, screen, ipcMain } = require('electron') // import electron
const path = require('node:path') // import path for ipc interactions
const  { readFileSync }  = require('fs') // reading capri's character sheet

require("dotenv").config() // Load environment variables from the .env file

//let sessionHistory = [] // array for the messages shared in current session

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

//async function updateMemory () {
  //const memLog = await caprisun.messages.create({
    //model: "claude-haiku-4-5",
    //max_tokens: 300,
    //system: capriSheet,
    //messages: [
      //sessionHistory,
      //{role: "user", content: memoryPrompt}
    //]
  //})
//}

app.whenReady().then(() => {

  ipcMain.handle('capri:speak', async (event, data) => { // Handle requests from the renderer to generate Capri's dialogue
    const userPrompt = data // create a constant for the data passed from user input from ipcrenderer
try { // wrap in a try catch to log errors and give a response 

    

    const reply = await caprisun.messages.create({
        model: "claude-haiku-4-5",
        max_tokens: 300,
        system: `${capriSheet}`, // uses the capri character sheet and loads message history
        messages: [
            {
                role: "user",
                content: userPrompt
            }
        ]
    });




// Extract all text blocks from Claude's response and combine them into one string
     return reply.content
    .filter(block => block.type === "text")
    .map(block => block.text)
    .join(""); 
}

  catch(error) {
    console.error(error)
    return "looks like something went wrong, Choom! Maybe look at the console instead of staring at me.."
  }

  })

  ipcMain.on('set-ignore-mouse-events', (event, ignore, options) => { // Update the window's mouse-event handling based on renderer requests
  const win = BrowserWindow.fromWebContents(event.sender)
  //console.log('ignore =', ignore)
  win.setIgnoreMouseEvents(ignore, options)
})

  createWindow()
})


app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})