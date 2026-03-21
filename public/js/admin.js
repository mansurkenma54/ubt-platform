document.addEventListener('DOMContentLoaded', () => {
    if (!localStorage.getItem('token') || localStorage.getItem('role') !== 'admin') {
        window.location.href = 'index.html';
    }

    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.clear();
        window.location.href = 'index.html';
    });

    const form = document.getElementById('addTestForm');
    const msgDiv = document.getElementById('adminMessage');
    const submitBtn = document.getElementById('submitTestBtn');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        submitBtn.disabled = true;
        submitBtn.textContent = 'Сақталуда...';

        try {
            const title = document.getElementById('tTitle').value;
            const subject = document.getElementById('tSubject').value;
            const duration = parseInt(document.getElementById('tDuration').value);
            const description = document.getElementById('tDesc').value;
            const rawText = document.getElementById('tQuestionsRaw').value;

            // Simple Parser
            const questions = parseQuestions(rawText);

            if (questions.length === 0) {
                throw new Error("Сұрақтар табылмады немесе формат қате!");
            }

            const data = {
                title, subject, duration_minutes: duration, description, questions
            };

            const res = await api.request('/tests', 'POST', data);
            
            msgDiv.textContent = 'Тест сәтті сақталды!';
            msgDiv.className = 'message success';
            form.reset();
        } catch (err) {
            msgDiv.textContent = err.message;
            msgDiv.className = 'message error';
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Тестті Сақтау';
        }
    });

    function parseQuestions(text) {
        const lines = text.split('\n').map(l => l.trim()).filter(l => l);
        const questions = [];
        let currentQ = null;

        for (let line of lines) {
            if (line.startsWith('<q1>') || line.startsWith('<q2>') || line.startsWith('<q3>')) {
                if (currentQ) questions.push(currentQ);
                
                let section = parseInt(line.substring(2, 3));
                let qText = line.substring(4).trim();
                
                currentQ = {
                    section: section,
                    question_text: qText,
                    options: []
                };
            } else if (line.startsWith('<v-t>') && currentQ) {
                currentQ.options.push({ text: line.substring(5).trim(), isCorrect: true });
            } else if (line.startsWith('<v>') && currentQ) {
                currentQ.options.push({ text: line.substring(3).trim(), isCorrect: false });
            }
        }
        
        if (currentQ) questions.push(currentQ);
        return questions;
    }
});
