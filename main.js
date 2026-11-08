const  Anthropic  = require("@anthropic-ai/sdk") // importing claude api
const { app, BrowserWindow, screen, ipcMain, globalShortcut } = require('electron') // import electron
const path = require('node:path') // import path for ipc interactions
const  { readFileSync, writeFileSync }  = require('fs') // reading capri's character sheet and writing to memory json

// constants and variables to be used in the app
require("dotenv").config() // Load environment variables from the .env file

let memoryData = JSON.parse(readFileSync("memory.json", "utf-8")) // reads the memory json file

let sessionHistory = [] // array for the messages shared in current session

const memoryPrompt = readFileSync('./memoryprompt.md', 'utf-8') // memory prompt to create summaries in updateMemory

const compressPrompt = readFileSync('./compressprompt.md', 'utf-8') // compress prompt to create summaries in compressMemory

const capriSheet = readFileSync('./capri.md', 'utf-8') // creating capri sheet into a variable

const caprisun = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY // initialising api key with anthropic
}) 


const createWindow = () => { // create the application window and set the attributes for it to be invisible and independent of the desktop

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


  win.webContents.openDevTools({ mode: 'detach' }) // opens dev tools in a detached window for debugging
  win.setIgnoreMouseEvents(true, {forward: true}) // allows the window to ignore mouse events and pass them through to the desktop
  win.loadFile('index.html') // loads index html
}


// working with capri's memory 
function saveMemory (data) { // function to save memory json file when app is closed
  try {
    writeFileSync("memory.json", JSON.stringify(data, null, 2)) // writes the memory json file with the updated memory data
  } catch(error) {
    console.error(error) // logs error if there is one
  }
}

async function compressMemory () { // function for capri to compress summaries in memory json file to save space. This is called when the app is closed and before it quits.
  try {
    const date = new Date() // create new date constant

    const today = date.toLocaleDateString('en-GB') // getting todays date to use in 00/00/0000 format

    const summaryList = [...memoryData.map(data => ({role: "user", content: `Date: ${data.date}, Summary: ${data.summary}`}))] // makes a list of previous summaries

    const compressLog = await caprisun.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 1000,
      system: capriSheet,
      messages: [
        ...summaryList,
        {role: "user", content: compressPrompt} // uses the compress prompt to compress existing summaries into a new summary
      ]
  });


  const compressedContent = compressLog.content 
  .filter(block => block.type === "text")
  .map(block => block.text)
  .join("");

  const compressedSummary = {date: today, summary: compressedContent} // creates a new summary object with the date and compressed summary
  memoryData = [compressedSummary] // overwrites the memory json variable with the new compressed summary

  saveMemory([compressedSummary]) // writes the compressed summary content to memory json overwriting it
} catch(error) {
    console.error(error) // logs error if there is one
  }
}

async function updateMemory () { // function for capri to update her memory json file with a summary of what happened in the session. This is called when the app is closed and before it quits.
  try {

      const date = new Date() // create new date constant
      
      const today = date.toLocaleDateString('en-GB') // getting todays date to use in 00/00/0000 format

      const memLog = await caprisun.messages.create({
        model: "claude-haiku-4-5",
        max_tokens: 1000,
        system: capriSheet,
        messages: [
          ...sessionHistory,
          {role: "user", content: memoryPrompt} // uses the memory prompt to create a summary of what was learnt what happened 
        ]
      });

    // filters out the text from the array of objects
    const memContent = memLog.content 
    .filter(block => block.type === "text")
    .map(block => block.text)
    .join("");


  memoryData.push({date: today, summary: memContent}) // pushes the summary and date into the memory json file
  saveMemory(memoryData) // writes the summary content to memory json
  
   return 
  } catch(error) {
    console.error(error)
  }
}

// app ready event to run ipccommunication and register the kill switch shortcut. will also handle interactions in the future

app.whenReady().then(() => {
  console.log(memoryData.length)

  if (memoryData.length > 10) { // if the memory json file has more than 10 summaries, compress it to save space
    compressMemory() // calls the compress memory function to compress the summaries in memory json file
  }

  const killSwitch = globalShortcut.register('CommandOrControl+Shift+Q', () => { //Capri's kill switch to quit app using a shortcut
    app.quit()
  })

  ipcMain.handle('capri:speak', async (event, data) => { // Handle requests from the renderer to generate Capri's dialogue
    const userPrompt = data // create a constant for the data passed from user input from ipcrenderer
try { // wrap in a try catch to log errors and give a response 

    const reply = await caprisun.messages.create({
        model: "claude-haiku-4-5",
        max_tokens: 1000,
        system: `${capriSheet}, HERE IS YOUR MEMORY WITH THE USER FROM PREVIOUS SESSIONS: ${memoryData.map(item => `${item.summary}, ${item.date}`).join(" ")}`, // uses the capri character sheet and loads message history
        messages: [
          ...sessionHistory, // use spread operater to spread the messages in the session history out
            {
                
                role: "user",
                content: userPrompt
            }
        ]
    });

    


// Extract all text blocks from Claude's response and combine them into one string
     const capriReply = reply.content // make the reply into a constant so that the assistants reply gets pushed into history
    .filter(block => block.type === "text")
    .map(block => block.text)
    .join("");

    sessionHistory.push({role: "user", content: userPrompt}) // push current user prompt into the session history array
    
    sessionHistory.push({role: "assistant", content: capriReply}) // push capri's reply into the session history.

    return capriReply
}

  catch(error) {
    console.error(error)
    console.log(sessionHistory)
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

let isQuit = false // bool to control whether to quit or not
let isSaving = false // bool to control whether to save or not to make sure update memory doesnt fire twice on shortcut call

app.on('before-quit', async (event)=> {
  try {
   if(!isQuit) {
    if(sessionHistory.length > 0) { // only update memory if there is a session history to update
      if(!isSaving) { // only update memory if it is not already saving

        isSaving = true // changes bool to prevent update memory from firing twice
        event.preventDefault() // prevents quitting for now

      await updateMemory() // executes memory update
      isQuit = true // changes bool to exit if statement and quit app
      app.quit() // quits app
    } else {
      event.preventDefault() // does not quit app mid save
    }
  }
   }

  } catch(error) {
    console.error("uhh we got an error choom: ", error) // logs error if there is one
  }
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

