# Heart Disease Prediction (Full-Stack)

Frontend: React + Tailwind CSS  
Backend: Python Flask API  
ML model: placeholder implemented; you can plug in your pre-trained model later.

## Folder Structure

- `frontend/` React app
- `backend/` Flask API

## Backend (Flask)

1. Open PowerShell in `backend/`
2. Create a virtual environment:
   - `python -m venv venv`
3. Activate it:
   - `.\venv\Scripts\Activate.ps1`
4. Install dependencies:
   - `pip install -r requirements.txt`
5. Run the API:
   - `python app.py`

API:
- `POST http://localhost:5000/predict`
- `GET http://localhost:5000/health`

Model integration:
- Place your trained model file in `backend/model.joblib` (or rename to `backend/model.pkl`)
- Ensure it supports `predict_proba(X)` for best results.

## Frontend (React)

1. Open PowerShell in `frontend/`
2. Install dependencies:
   - `npm install`
3. Start the dev server:
   - `npm run dev`

Optional: set the backend URL (if your backend runs elsewhere)
- ` $env:VITE_API_URL="http://localhost:5000" `

Pages:
- `/` Home
- `/predict` Prediction Form
- `/result` Result
- `/dashboard` Dashboard (prediction history)

