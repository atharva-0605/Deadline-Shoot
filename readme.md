backend :
cd backend
.\venv\Scripts\Activate.ps1
uvicorn main:app --port 8000 --reload

fronend:
cd frontend
npm run dev