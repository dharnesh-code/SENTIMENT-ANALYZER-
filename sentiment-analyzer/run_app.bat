@echo off
echo ===================================================
echo Starting Nexus Product Sentiment Analyzer Dashboard
echo ===================================================

echo [1/2] Installing Backend Dependencies and Starting Flask API...
cd backend
start cmd /k "pip install -r requirements.txt && python app.py"

echo [2/2] Starting React Frontend...
cd ../frontend
start cmd /k "npm run dev"

echo Both servers are starting. 
echo - The backend API will be available at http://localhost:5000
echo - The frontend UI will be available at http://localhost:5173
echo.
echo Press any key to exit this installer script...
pause
