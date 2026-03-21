document.addEventListener('DOMContentLoaded', () => {
    // Тексеру
    if (!localStorage.getItem('token') || localStorage.getItem('role') !== 'student') {
        window.location.href = 'index.html';
    }

    document.getElementById('studentName').textContent = localStorage.getItem('full_name');

    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.clear();
        window.location.href = 'index.html';
    });

    const testsTab = document.getElementById('testsTab');
    const ratingTab = document.getElementById('ratingTab');
    const testsSection = document.getElementById('testsSection');
    const ratingSection = document.getElementById('ratingSection');

    testsTab.addEventListener('click', () => {
        testsTab.classList.add('active');
        ratingTab.classList.remove('active');
        testsSection.style.display = 'block';
        ratingSection.style.display = 'none';
        loadTests();
    });

    ratingTab.addEventListener('click', () => {
        ratingTab.classList.add('active');
        testsTab.classList.remove('active');
        ratingSection.style.display = 'block';
        testsSection.style.display = 'none';
        loadLeaderboard();
    });

    async function loadTests() {
        try {
            const tests = await api.request('/tests');
            const list = document.getElementById('testsList');
            list.innerHTML = '';
            
            if (tests.length === 0) {
                list.innerHTML = '<p>Қазіргі уақытта тесттер жоқ.</p>';
                return;
            }

            tests.forEach(test => {
                const card = document.createElement('div');
                card.className = 'card';
                card.innerHTML = `
                    <div class="badge">📚 ${test.subject}</div>
                    <h3>${test.title}</h3>
                    <p>⏱ ${test.duration_minutes} минут &nbsp;|&nbsp; ${test.description || 'ҰБТ форматты тест'}</p>
                    <button class="primary-btn" onclick="startTest(${test.id})" style="margin-top: 8px;">
                        ▶ Тестті Бастау
                    </button>
                `;
                list.appendChild(card);
            });
        } catch (err) {
            console.error(err);
            alert('Тесттерді жүктеу кезінде қате кетті.');
        }
    }

    async function loadLeaderboard() {
        try {
            const results = await api.request('/results/leaderboard');
            const tbody = document.getElementById('leaderboardBody');
            tbody.innerHTML = '';

            results.forEach((res, index) => {
                let place = index + 1;
                if (place === 1) place = '🥇 1';
                else if (place === 2) place = '🥈 2';
                else if (place === 3) place = '🥉 3';

                const minutes = Math.floor(res.time_spent_seconds / 60);
                const seconds = res.time_spent_seconds % 60;
                
                tbody.innerHTML += `
                    <tr>
                        <td><strong>${place}</strong></td>
                        <td>${res.full_name}</td>
                        <td>${res.school}<br><small style="color:var(--text-muted)">${res.grade}</small></td>
                        <td>${res.test_title}<br><small style="color:var(--text-muted)">${res.subject}</small></td>
                        <td style="font-weight: 700; color: var(--primary);">${res.score}</td>
                        <td>${minutes}:${seconds < 10 ? '0' : ''}${seconds} мин</td>
                    </tr>
                `;
            });
        } catch (err) {
            console.error(err);
            alert('Рейтингті жүктеу кезінде қате кетті.');
        }
    }

    window.startTest = (testId) => {
        // Resume мүмкіндігі үшін
        localStorage.setItem('currentTestId', testId);
        window.location.href = 'test.html';
    };

    // Алғашқы жүктеу
    loadTests();
});
