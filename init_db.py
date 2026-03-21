import psycopg2
import sys

# The user's provided Neon connection string
DB_URL = "postgresql://neondb_owner:npg_okOE2hWBMpX4@ep-withered-frost-amnqmmh7-pooler.c-5.us-east-1.aws.neon.tech/neondb?sslmode=require"

SQL = """
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    school VARCHAR(150),
    grade VARCHAR(50),
    role VARCHAR(20) DEFAULT 'student'
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS nickname VARCHAR(100) UNIQUE;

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
    section INT NOT NULL,
    question_text TEXT NOT NULL,
    options JSONB NOT NULL,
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

-- Default admin account insertion
INSERT INTO users (full_name, nickname, password_hash, school, grade, role)
SELECT 'Жүйелік Админ', 'mansur123', '$2a$10$Q7y0v8qBvJb8hR/NzvB5dOJQc/H/2oV1MvN8.u/M3E2z1PqY0gRti', 'Admin', 'Admin', 'admin'
WHERE NOT EXISTS (
    SELECT id FROM users WHERE nickname = 'mansur123'
);
"""

def init_db():
    print("Connecting to Neon Database...")
    try:
        conn = psycopg2.connect(DB_URL)
        cur = conn.cursor()
        print("Executing schema queries...")
        cur.execute(SQL)
        conn.commit()
        cur.close()
        conn.close()
        print("Database initialized successfully!")
    except Exception as e:
        print(f"Error initializing DB: {e}")
        sys.exit(1)

if __name__ == "__main__":
    init_db()
