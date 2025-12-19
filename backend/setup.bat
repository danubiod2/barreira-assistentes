@echo off
echo ========================================
echo Barreira Assistentes - Backend Setup
echo ========================================
echo.

echo [1/5] Creating virtual environment...
python -m venv venv
if errorlevel 1 (
    echo ERROR: Failed to create virtual environment
    pause
    exit /b 1
)

echo [2/5] Activating virtual environment...
call venv\Scripts\activate.bat

echo [3/5] Installing dependencies...
pip install -r requirements.txt
if errorlevel 1 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)

echo [4/5] Creating .env file...
if not exist .env (
    copy .env.example .env
    echo Please edit .env file and set your SECRET_KEY
    echo You can generate one with: python -c "import secrets; print(secrets.token_urlsafe(32))"
)

echo [5/5] Initializing database...
python -m app.init_db

echo.
echo ========================================
echo Setup complete!
echo ========================================
echo.
echo To start the server, run:
echo   venv\Scripts\activate
echo   uvicorn app.main:app --reload
echo.
echo Then visit: http://localhost:8000/docs
echo.
pause
