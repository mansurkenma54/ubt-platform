-- Кестелер құру (Егер жоқ болса)

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    school VARCHAR(150),
    grade VARCHAR(50),
    role VARCHAR(20) DEFAULT 'student' -- 'student' or 'admin'
);

CREATE TABLE IF NOT EXISTS tests (
    id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    subject VARCHAR(100) NOT NULL,
    duration_minutes INT NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS questions (
    id SERIAL PRIMARY KEY,
    test_id INT REFERENCES tests(id) ON DELETE CASCADE,
    section INT NOT NULL, -- 1 (бір жауап), 2 (сәйкестендіру), 3 (көп жауап)
    question_text TEXT NOT NULL,
    options JSONB NOT NULL, -- [{"text": "A", "isCorrect": true}, ...] немесе сәйкестендіру үшін арнайы формат
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS results (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    test_id INT REFERENCES tests(id) ON DELETE CASCADE,
    score DECIMAL(5, 2) NOT NULL,
    time_spent_seconds INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Админ аккаунтын автоматты түрде қосу (Егер жоқ болса)
-- Пароль "060331", bcrypt арқылы шифрланған
INSERT INTO users (full_name, password_hash, school, grade, role)
SELECT 'mansur123', '$2a$10$Q7y0v8qBvJb8hR/NzvB5dOJQc/H/2oV1MvN8.u/M3E2z1PqY0gRti', 'Admin School', 'Admin', 'admin'
WHERE NOT EXISTS (
    SELECT id FROM users WHERE full_name = 'mansur123'
);

-- Лақап ат (Nickname) бағанын қосу
ALTER TABLE users ADD COLUMN IF NOT EXISTS nickname VARCHAR(100) UNIQUE;
