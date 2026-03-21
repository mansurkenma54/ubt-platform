document.addEventListener('DOMContentLoaded', async () => {
    if (!localStorage.getItem('token') || localStorage.getItem('role') !== 'student') {
        window.location.href = 'index.html';
    }

    const testId = localStorage.getItem('currentTestId');
    if (!testId) {
        window.location.href = 'student.html';
    }

    let testData = null;
    let currentIdx = 0;
    let userAnswers = {}; // { question_id: [selected options or values] }
    let timeRemaining = 0;
    let initialTime = 0;
    let timerInterval;

    const els = {
        title: document.getElementById('testTitle'),
        subject: document.getElementById('testSubject'),
        timer: document.getElementById('timerDisplay'),
        loader: document.getElementById('loader'),
        container: document.getElementById('questionContainer'),
        qNum: document.getElementById('currentQuestionNum'),
        qTotal: document.getElementById('totalQuestions'),
        progressBar: document.getElementById('progressBar'),
        qText: document.getElementById('qText'),
        options: document.getElementById('optionsContainer'),
        prevBtn: document.getElementById('prevBtn'),
        nextBtn: document.getElementById('nextBtn'),
        finishBtnContainer: document.getElementById('finishBtnContainer'),
        finishBtn: document.getElementById('finishBtn'),
        resultScreen: document.getElementById('resultScreen'),
    };

    try {
        const res = await api.request(`/tests/${testId}`);
        testData = res;
        initialTime = testData.test.duration_minutes * 60;
        
        // Resume check
        const savedProgress = JSON.parse(localStorage.getItem(`testProgress_${testId}`));
        if (savedProgress) {
            userAnswers = savedProgress.answers || {};
            timeRemaining = savedProgress.timeRemaining || initialTime;
        } else {
            timeRemaining = initialTime;
            // Араластыру (Shuffle) логикасы
            testData.questions.forEach(q => {
                if (q.options && Array.isArray(q.options)) {
                    q.options.sort(() => Math.random() - 0.5);
                }
            });
        }

        els.title.textContent = testData.test.title;
        els.subject.textContent = testData.test.subject;
        els.qTotal.textContent = testData.questions.length;
        
        els.loader.style.display = 'none';
        els.container.style.display = 'block';

        startTimer();
        renderQuestion();
    } catch (err) {
        alert('Тестті жүктеу кезінде қате кетті!');
        window.location.href = 'student.html';
    }

    function startTimer() {
        timerInterval = setInterval(() => {
            timeRemaining--;
            
            // Auto save
            if (timeRemaining % 5 === 0) {
                localStorage.setItem(`testProgress_${testId}`, JSON.stringify({
                    answers: userAnswers,
                    timeRemaining: timeRemaining
                }));
            }

            if (timeRemaining <= 0) {
                clearInterval(timerInterval);
                finishTest(); // Auto submit
            }

            const rMinutes = Math.floor(timeRemaining / 60);
            const rSeconds = timeRemaining % 60;
            els.timer.textContent = `${rMinutes}:${rSeconds < 10 ? '0' : ''}${rSeconds}`;
        }, 1000);
    }

    function renderQuestion() {
        if (!testData || !testData.questions) return;
        const q = testData.questions[currentIdx];
        
        els.qNum.textContent = currentIdx + 1;
        // Update progress bar
        if (els.progressBar && testData.questions.length > 0) {
            els.progressBar.style.width = ((currentIdx + 1) / testData.questions.length * 100) + '%';
        }
        els.qText.innerHTML = q.question_text.replace(/\n/g, '<br>');
        els.options.innerHTML = '';

        const savedAnswers = userAnswers[q.id] || [];
        
        // Render 1-бөлім және 3-бөлім
        if (q.section === 1 || q.section === 3) {
            const isMultiple = q.section === 3;
            q.options.forEach((opt, idx) => {
                const label = document.createElement('label');
                label.className = `option-label ${savedAnswers.includes(idx) ? 'selected' : ''}`;
                
                const input = document.createElement('input');
                input.type = isMultiple ? 'checkbox' : 'radio';
                input.name = `question_${q.id}`;
                input.value = idx;
                if (savedAnswers.includes(idx)) input.checked = true;

                input.addEventListener('change', () => {
                    if (isMultiple) {
                        label.classList.toggle('selected', input.checked);
                        if (!userAnswers[q.id]) userAnswers[q.id] = [];
                        if (input.checked) userAnswers[q.id].push(idx);
                        else userAnswers[q.id] = userAnswers[q.id].filter(i => i !== idx);
                    } else {
                        document.querySelectorAll('.option-label').forEach(l => l.classList.remove('selected'));
                        label.classList.add('selected');
                        userAnswers[q.id] = [idx];
                    }
                });

                label.appendChild(input);
                label.appendChild(document.createTextNode(opt.text));
                els.options.appendChild(label);
            });
        } 
        // Render 2-бөлім (Сәйкестендіру) - Оңайлатылған нұсқа: екі таңдау
        else if (q.section === 2) {
            // For matching, we assume pairs are in q.options
            q.options.forEach((opt, idx) => {
                const div = document.createElement('div');
                div.style.marginBottom = '10px';
                const label = document.createElement('label');
                label.innerHTML = `<strong>${opt.text}</strong>`;
                label.style.display = 'block';
                label.style.marginBottom = '5px';
                
                const select = document.createElement('select');
                select.className = 'input-group';
                select.style.width = '100%';
                select.style.padding = '10px';
                
                // Shuffle other side for matching
                const mixedOptions = [...q.options].sort(() => Math.random() - 0.5);
                select.innerHTML = `<option value="">-- Таңдаңыз --</option>`;
                mixedOptions.forEach((mo, mIdx) => {
                    const option = document.createElement('option');
                    // We check if the text matches (true correct index)
                    const isSelected = savedAnswers[idx] && savedAnswers[idx].selectedText === mo.text;
                    if (isSelected) option.selected = true;
                    option.value = mIdx;
                    option.textContent = mo.text; // For simplicity in this demo, just matching to themselves or others
                    select.appendChild(option);
                });

                select.addEventListener('change', (e) => {
                    if (!userAnswers[q.id]) userAnswers[q.id] = [];
                    const selText = select.options[select.selectedIndex].text;
                    userAnswers[q.id][idx] = { selectedText: selText, isCorrect: selText === opt.text };
                });

                div.appendChild(label);
                div.appendChild(select);
                els.options.appendChild(div);
            });
        }

        // Navigation
        els.prevBtn.disabled = currentIdx === 0;
        els.nextBtn.style.display = currentIdx === testData.questions.length - 1 ? 'none' : 'block';
        els.finishBtnContainer.style.display = currentIdx === testData.questions.length - 1 ? 'block' : 'none';
    }

    els.prevBtn.addEventListener('click', () => {
        if (currentIdx > 0) {
            currentIdx--;
            renderQuestion();
        }
    });

    els.nextBtn.addEventListener('click', () => {
        if (currentIdx < testData.questions.length - 1) {
            currentIdx++;
            renderQuestion();
        }
    });

    els.finishBtn.addEventListener('click', () => {
        if (confirm("Тестті аяқтауға сенімдісіз бе?")) {
            finishTest();
        }
    });

    async function finishTest() {
        clearInterval(timerInterval);
        els.container.style.display = 'none';
        els.loader.style.display = 'block';
        els.loader.innerHTML = '<div style="font-size:36px;margin-bottom:12px;">⏳</div><h3 style="color:var(--text-muted);font-weight:500;">Нәтиже есептелуде…</h3>';

        let totalScore = 0;
        
        // Scoring Logic
        testData.questions.forEach(q => {
            const uAns = userAnswers[q.id] || [];
            
            if (q.section === 1) {
                if (uAns.length > 0 && q.options[uAns[0]].isCorrect) {
                    totalScore += 1;
                }
            } else if (q.section === 2) {
                let correctCount = 0;
                for (let i = 0; i < uAns.length; i++) {
                    if (uAns[i] && uAns[i].isCorrect) correctCount++;
                }
                if (correctCount >= 2) totalScore += 2;
                else if (correctCount === 1) totalScore += 1;
            } else if (q.section === 3) {
                // Көп жауап, 6 вариант
                let correctSelected = 0;
                let wrongSelected = 0;
                let totalCorrect = q.options.filter(o => o.isCorrect).length;

                uAns.forEach(idx => {
                    if (q.options[idx].isCorrect) correctSelected++;
                    else wrongSelected++;
                });

                if (wrongSelected > 1) {
                    totalScore += 0;
                } else if (wrongSelected === 1 && totalCorrect > 1) {
                    totalScore += 0; // if 2+ mistakes it's 0 (here 1 mistake, but depends on rule, let's say 0.5)
                } else {
                    if (correctSelected === totalCorrect && wrongSelected === 0) totalScore += 2; 
                    else if (correctSelected > 0) totalScore += 1; 
                }
            }
        });

        const timeSpent = initialTime - timeRemaining;

        try {
            await api.request('/results', 'POST', {
                test_id: testId,
                score: totalScore,
                time_spent_seconds: timeSpent
            });

            localStorage.removeItem(`testProgress_${testId}`); // Тест бітті, өшіру
            localStorage.removeItem('currentTestId');

            els.loader.style.display = 'none';
            els.resultScreen.style.display = 'block';
            
            const rMinutes = Math.floor(timeSpent / 60);
            const rSeconds = timeSpent % 60;
            
            document.getElementById('finalScore').textContent = totalScore;
            document.getElementById('timeSpent').textContent = `${rMinutes}:${rSeconds < 10 ? '0' : ''}${rSeconds} минут`;

        } catch (err) {
            alert('Нәтижені сақтау қатесі!');
            window.location.href = 'student.html';
        }
    }
});
