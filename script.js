// 1. Айнымалылар
let isPremium = false; 
const API_URL = 'http://localhost:3000';

// 2. Видеоларды серверден жүктеу функциясы
async function loadVideos() {
    const container = document.getElementById('videoContainer');
    if (!container) return;

    try {
        const response = await fetch(`${API_URL}/videos`);
        
        if (!response.ok) {
            throw new Error(`Сервер қатесі: ${response.status}`);
        }

        const videos = await response.json();
        container.innerHTML = ''; // Жүктелу хабарламасын өшіру

        if (!Array.isArray(videos) || videos.length === 0) {
            container.innerHTML = '<p>Әзірге видеолар жоқ.</p>';
            return;
        }

        videos.forEach(v => {
            const videoCard = document.createElement('div');
            videoCard.className = 'video-card';
            videoCard.style.marginBottom = "40px";

            // Әр видео үшін HTML құрылымы
            videoCard.innerHTML = `
                <h2 style="color: white; margin-bottom: 10px;">${v.title}</h2>
                <div class="video-wrapper" style="position: relative;">
                    <video src="${API_URL}/${v.src}" controls width="600" style="border-radius: 10px;"></video>
                    <div class="lock-overlay" style="display: none; position: absolute; top:0; left:0; width:100%; height:100%; background: rgba(0,0,0,0.7); color: white; justify-content: center; align-items: center; border-radius: 10px;">
                        🔑 Премиум қажет
                    </div>
                </div>
            `;

            const videoElement = videoCard.querySelector('video');
            const overlay = videoCard.querySelector('.lock-overlay');

            // Премиум тексеру логикасы
            videoElement.addEventListener('play', function(e) {
                if (!isPremium) {
                    videoElement.pause();
                    overlay.style.display = 'flex';
                    alert("Бұл видеоны көру үшін Премиум жазылым қажет!");
                }
            });

            container.appendChild(videoCard);
        });
    } catch (error) {
        console.error("Видеоларды жүктеу қатесі:", error);
        container.innerHTML = `<p style="color: red;">Қате: Сервермен байланыс жоқ</p>`;
    }
}

// 3. Премиум сатып алу батырмасы (имитация)
const buyBtn = document.getElementById('buyPremium');
if (buyBtn) {
    buyBtn.addEventListener('click', function() {
        isPremium = true;
        alert("Құттықтаймыз! Сіз Премиум алдыңыз. Енді барлық видео ашық.");
        // Бетті жаңартпай-ақ барлық блоктарды жасыруға болады
        document.querySelectorAll('.lock-overlay').forEach(el => el.style.display = 'none');
    });
}

// 4. Іздеу логикасы
const searchInput = document.querySelector('.search-container input');
if (searchInput) {
    searchInput.addEventListener('input', function() {
        const query = this.value.toLowerCase();
        const cards = document.querySelectorAll('.video-card');
        
        cards.forEach(card => {
            const title = card.querySelector('h2').innerText.toLowerCase();
            if (title.includes(query)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });
}

// Бет жүктелгенде іске қосу
document.addEventListener('DOMContentLoaded', loadVideos);