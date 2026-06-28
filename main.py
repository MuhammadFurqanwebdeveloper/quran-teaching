
# Production-ready starter for Cloudflare Pages + Render
import os
import sqlite3
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_FILE = os.path.join(BASE_DIR, "quran_teaching.db")

def get_conn():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_conn()
    c = conn.cursor()
    c.execute("""CREATE TABLE IF NOT EXISTS users(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        gender TEXT NOT NULL
    )""")
    c.execute("""CREATE TABLE IF NOT EXISTS courses(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE
    )""")
    c.execute("""CREATE TABLE IF NOT EXISTS payments(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        course_name TEXT NOT NULL,
        paid_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id)
    )""")
    c.executemany("INSERT OR IGNORE INTO courses(name) VALUES(?)",
                  [("Arabic Grammar",),("Quran Reading",),("Tajweed",),("Hifz",)])
    c.executemany(
        "INSERT OR IGNORE INTO users(name,email,password,gender) VALUES(?,?,?,?)",
        [("Ali","ali@example.com","1234","male"),
         ("Fatima","fatima@example.com","pass123","female")]
    )
    conn.commit()
    conn.close()

@app.get("/")
def health():
    return jsonify({"status":"online","message":"Quran Teaching API running"})

@app.post("/signin")
def signin():
    data=request.get_json(silent=True) or {}
    name=data.get("name","").strip()
    email=data.get("email","").strip()
    password=data.get("password","").strip()
    gender=data.get("gender","").strip()
    if not all([name,email,password,gender]):
        return jsonify(success=False,message="All fields required"),400
    conn=get_conn()
    user=conn.execute(
        "SELECT id,name,email FROM users WHERE name=? AND email=? AND password=? AND gender=?",
        (name,email,password,gender)
    ).fetchone()
    conn.close()
    if not user:
        return jsonify(success=False,message="Invalid credentials"),401
    return jsonify(success=True,user_id=user["id"],name=user["name"],email=user["email"])

@app.get("/courses")
def courses():
    conn=get_conn()
    rows=conn.execute("SELECT id,name FROM courses").fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

@app.get("/user/<int:user_id>")
def user(user_id):
    conn=get_conn()
    row=conn.execute("SELECT id,name,email FROM users WHERE id=?",(user_id,)).fetchone()
    conn.close()
    if not row:
        return jsonify(success=False,message="User not found"),404
    return jsonify(dict(row))

@app.post("/pay")
def pay():
    data=request.get_json(silent=True) or {}
    user_id=data.get("user_id")
    course=data.get("course","").strip()
    if not user_id or not course:
        return jsonify(success=False,message="user_id and course required"),400
    conn=get_conn()
    if not conn.execute("SELECT 1 FROM users WHERE id=?",(user_id,)).fetchone():
        conn.close()
        return jsonify(success=False,message="User not found"),404
    if not conn.execute("SELECT 1 FROM courses WHERE name=?",(course,)).fetchone():
        conn.close()
        return jsonify(success=False,message="Course not found"),404
    conn.execute("INSERT INTO payments(user_id,course_name) VALUES(?,?)",(user_id,course))
    conn.commit()
    conn.close()
    return jsonify(success=True,message="Payment stored")

if __name__=="__main__":
    init_db()
    app.run(host="0.0.0.0",port=int(os.environ.get("PORT",5000)))
