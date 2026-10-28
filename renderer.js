window.addEventListener('DOMContentLoaded', () => {
    const capri = document.getElementById('caprimoji')
    const text = document.querySelector('h1')

    // adds click functionality to capri to change her emoji and call api request to use the function to ask capri and communicate with main
    capri.addEventListener("click", async() => {
        if(capri.getAttribute('src') === './images/emoji1.png' ) {
            capri.src = './images/emoji2.png'
            const line =  await window.electronAPI.askCapri().then(line => {text.textContent = line})
          
        } else {
             capri.src = './images/emoji1.png'
             const line = await window.electronAPI.askCapri().then(line => {text.textContent = line})
             
        }
    })
})