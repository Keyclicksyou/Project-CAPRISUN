window.addEventListener('DOMContentLoaded', () => {
    const capri = document.getElementById('clickThroughElement')
    const emoji = capri.querySelector('img')

    capri.addEventListener("click", () => {
        if(emoji.getAttribute('src') === './images/emoji1.png' ) {
            emoji.src = './images/emoji2.png'
        } else {
             emoji.src = './images/emoji1.png'
        }
    })
})