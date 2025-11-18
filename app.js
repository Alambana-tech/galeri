// app.js - Script untuk halaman login

// Password yang sudah ditentukan
const PASSWORDS = {
    admin: 'admin123',
    user: 'user123'
};

// Ambil elemen form
const loginForm = document.getElementById('loginForm');
const passwordInput = document.getElementById('password');
const errorMessage = document.getElementById('errorMessage');

// Event listener untuk form submit
loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const password = passwordInput.value.trim();
    
    // Cek password dan tentukan role
    if (password === PASSWORDS.admin) {
        // Login sebagai admin
        sessionStorage.setItem('userRole', 'admin');
        sessionStorage.setItem('isLoggedIn', 'true');
        window.location.href = 'gallery.html';
    } else if (password === PASSWORDS.user) {
        // Login sebagai user
        sessionStorage.setItem('userRole', 'user');
        sessionStorage.setItem('isLoggedIn', 'true');
        window.location.href = 'gallery.html';
    } else {
        // Password salah
        showError('Password salah! Silakan coba lagi.');
        passwordInput.value = '';
        passwordInput.focus();
    }
});

// Fungsi untuk menampilkan error message
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
    
    setTimeout(() => {
        errorMessage.classList.remove('show');
    }, 3000);
}

// Cek apakah sudah login, jika sudah redirect ke gallery
if (sessionStorage.getItem('isLoggedIn') === 'true') {
    window.location.href = 'gallery.html';
}