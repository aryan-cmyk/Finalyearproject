@echo off
echo Starting MongoDB...
net start MongoDB

echo Activating virtual environment...
call venv\Scripts\activate

echo Starting Flask backend...
python -m backend.app

pause