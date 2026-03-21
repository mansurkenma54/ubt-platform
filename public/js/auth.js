document.addEventListener('DOMContentLoaded', () => {
    // Токен болса, кіріп тұрған бетке лақтыру
    if (localStorage.getItem('token')) {
        const role = localStorage.getItem('role');
        window.location.href = role === 'admin' ? 'admin.html' : 'student.html';
    }

    const loginTab = document.getElementById('loginTab');
    const registerTab = document.getElementById('registerTab');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const authMessage = document.getElementById('authMessage');

    // Табтар ауыстыру
    loginTab.addEventListener('click', () => {
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
        loginForm.classList.add('active-form');
        registerForm.classList.remove('active-form');
        authMessage.textContent = '';
    });

    registerTab.addEventListener('click', () => {
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
        registerForm.classList.add('active-form');
        loginForm.classList.remove('active-form');
        authMessage.textContent = '';
    });

    // Функция: Хабарлама шығару
    const showMessage = (msg, isError = false) => {
        authMessage.textContent = msg;
        authMessage.className = `message ${isError ? 'error' : 'success'}`;
    };

    // Кіру
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nickname = document.getElementById('loginNickname').value;
        const password = document.getElementById('loginPassword').value;

        try {
            const res = await api.request('/auth/login', 'POST', { nickname, password });
            localStorage.setItem('token', res.token);
            localStorage.setItem('role', res.role);
            localStorage.setItem('full_name', res.full_name);
            
            window.location.href = res.role === 'admin' ? 'admin.html' : 'student.html';
        } catch (err) {
            showMessage(err.message, true);
        }
    });

    // Тіркелу
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const full_name = document.getElementById('regName').value;
        const nickname = document.getElementById('regNickname').value;
        const school = document.getElementById('regSchool').value;
        const grade = document.getElementById('regGrade').value;
        const password = document.getElementById('regPassword').value;

        try {
            const res = await api.request('/auth/register', 'POST', { full_name, nickname, password, school, grade });
            showMessage(res.message + ' Енді кіріңіз.');
            setTimeout(() => {
                loginTab.click();
            }, 2000);
        } catch (err) {
            showMessage(err.message, true);
        }
    });
});
