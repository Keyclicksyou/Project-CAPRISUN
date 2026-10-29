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
                const line =  await window.electronAPI.speakToCapri(prompt)
                text.textContent = line
                capri.src = './images/emoji2.png'
                // creates a promise which uses the settimeout function to create a delay before displaying capris original emoji to give some animation and life to her
                await new Promise(wait => setTimeout(wait, 2000))
                capri.src = './images/emoji1.png'
            }
    })
})