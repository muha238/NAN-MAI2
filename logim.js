const API_URL = 'http://localhost:3000';

// Тіркелу бөлімі
document.getElementById('signupForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const username = document.getElementById('newUsername').value;
    const email = document.getElementById('newEmail').value;
    const password = document.getElementById('newPassword').value;

    try {
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });

        const data = await response.json();
        alert(data.message);
        if (response.ok) document.getElementById('signupForm').reset();
    } catch (error) {
        alert("Серверге қосылу мүмкін болмады.");
    }
});

// Кіру бөлімі
document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (data.success) {
            alert(data.message);
            localStorage.setItem('currentUser', JSON.stringify(data.user)); // Пайдаланушыны сақтап қою
            window.location.href = "index.html"; // Басты бетке өту
        } else {
            alert(data.message);
        }
    } catch (error) {
        alert("Сервермен байланыс үзілді.");
    }
});
