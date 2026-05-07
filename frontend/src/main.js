document.addEventListener('DOMContentLoaded', () => {
    
    // Si ya tiene session, mandarlo al dashboard
    if (localStorage.getItem('token') && localStorage.getItem('user')) {
        window.location.href = '/dashboard.html';
        return;
    }

    const loginForm = document.getElementById('loginForm');
    const errorMsg = document.getElementById('errorMsg');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            try {
                // LLAMADA A BACKEND REAL MYSQL
                const API_URL = '/api';
                const response = await fetch(`${API_URL}/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (response.ok) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('user', JSON.stringify(data.user));
                    window.location.href = '/dashboard.html';
                } else {
                    errorMsg.textContent = 'Credenciales incorrectas';
                    errorMsg.style.display = 'block';
                }
            } catch (error) {
                console.error("Error en login:", error);
                errorMsg.textContent = 'Error al conectar con el servidor';
                errorMsg.style.display = 'block';
            }
        });
    }
});
