import sqlite3
import hashlib
from fastapi import FastAPI, HTTPException, Response, Depends
from authx import AuthX, AuthXConfig
from pydantic import BaseModel

app = FastAPI()

config = AuthXConfig() #
config.JWT_SECRET_KEY = "SECRET_KEY"
config.JWT_ACCESS_COOKIE_NAME = "my_access_token"
config.JWT_TOKEN_LOCATION = ["cookies"]

security = AuthX(config=config)

# Создаём файл базы данных users.db и таблицу пользователей при запуске
conn = sqlite3.connect("users.db", check_same_thread=False)
cursor = conn.cursor()
cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT
    )
""")
conn.commit()


# Функция для превращения пароля в безопасный хеш (шифр)
def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()


class UserSchema(BaseModel):
    username: str
    password: str


# Регистрация нового пользователя
@app.post("/register")
def register(creds: UserSchema):
    hashed_pw = hash_password(creds.password)
    try:
        cursor.execute(
            "INSERT INTO users (username, password) VALUES (?, ?)",
            (creds.username, hashed_pw)
        )
        conn.commit()
        return {"message": f"Пользователь {creds.username} успешно создан!"}
    except sqlite3.IntegrityError:
        # Ошибка сработает, если такой username уже есть в базе (из-за слова UNIQUE)
        raise HTTPException(status_code=400, detail="Такой логин уже занят")


# Вход в аккаунт через проверку в базе данных
@app.post("/login")
def login(creds: UserSchema, response: Response):
    hashed_pw = hash_password(creds.password)
    cursor.execute(
        "SELECT id FROM users WHERE username = ? AND password = ?",
        (creds.username, hashed_pw)
    )
    user = cursor.fetchone()

    if user:
        # В uid передаём реальный id пользователя из базы данных
        token = security.create_access_token(uid=str(user[0]))
        response.set_cookie(config.JWT_ACCESS_COOKIE_NAME, token)
        return {"access_token": token}

    raise HTTPException(status_code=401, detail="Неверный логин или пароль")


# Защищённая страница
@app.get("/protected", dependencies=[Depends(security.access_token_required)])
def protected():
    return {"data": "TOP SECRET"}
