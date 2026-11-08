window.addEventListener('DOMContentLoaded', () => {
    const capri = document.getElementById('caprimoji')
    const text = document.querySelector('p')
    const input = document.getElementById('userInput')

    // adds keydown functionality to capri to change her emoji and call api request to use the function to speak to capri and communicate with main based on user input
    input.addEventListener("keydown", async(event) => {
            const prompt = input.value.trim()

            //console.log(event.key)
            if (event.key === "Enter" && prompt !== "") {
                capri.src = './images/emoji3.png'
                //console.log(typeof data)
                const line =  await window.electronAPI.speakToCapri(prompt) // calls the speakToCapri function in preload.js which sends the user input to main.js and returns capris response
                text.textContent = line // sets the text content of the p element to capris response
                capri.src = './images/emoji2.png' // changes capris emoji to a thinking face while she is processing the request and generating a response
                // creates a promise which uses the settimeout function to create a delay before displaying capris original emoji to give some animation and life to her
                await new Promise(wait => setTimeout(wait, 2000))
                capri.src = './images/emoji1.png'
            }
    })
})