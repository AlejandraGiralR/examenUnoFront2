document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('userLogin'));
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    const nameSpan = document.querySelector('#nombre-usuario');
    if (nameSpan) nameSpan.textContent = `${user.usuario} (${user.rol})`;

    const btnLogout = document.querySelector('#btnLogout');
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            localStorage.removeItem('userLogin');
            window.location.href = 'login.html';
        });
    }
});
