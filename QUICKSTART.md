# SkillChain Quick Start Guide

Get SkillChain running in 5 minutes!

## Prerequisites
- Node.js (v14+)
- Python (v3.8+)
- MongoDB (running locally)
- Git

## Quick Start

### Step 1: Install & Start Backend (Terminal 1)
```bash
cd backend
npm install
npm run dev
```
*****************
cd D:\miniprojectsem4\backend
npm run dev
*****************

✅ Backend on http://localhost:5000

### Step 2: Install & Start ML Service (Terminal 2)
```bash
cd ml_service
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python app.py
```
*****************
cd D:\miniprojectsem4\ml_service
python -m venv venv
python app.py
*****************

✅ ML Service on http://localhost:5001

### Step 3: Install & Start Frontend (Terminal 3)
```bash
cd frontend
npm install
npm start
```
*****************
cd D:\miniprojectsem4\frontend
npm start
*****************
✅ Frontend on http://localhost:3000

## Test the Application

### 1. Register a New User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "freelancer"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 3. Open Frontend
Go to http://localhost:3000 in your browser

## Health Checks
- Backend: http://localhost:5000/health
- ML Service: http://localhost:5001/health
- Frontend: http://localhost:3000

## File Structure
```
skillchain/
├── backend/          # Node.js/Express API
├── ml_service/       # Flask ML API
├── frontend/         # React UI
├── docs/            # Documentation
└── README.md        # Full documentation
```

## Troubleshooting

**MongoDB not running?**
```bash
# Start MongoDB
mongod  # macOS/Linux or service on Windows
```

**Port already in use?**
```bash
# Kill process on port
# Windows: taskkill /PID <pid> /F
# macOS/Linux: kill -9 <pid>
```

**Dependencies not installing?**
```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Next Steps
1. Read [SETUP.md](docs/SETUP.md) for detailed setup
2. Read [API.md](docs/API.md) for API documentation
3. Check [DEVELOPMENT.md](docs/DEVELOPMENT.md) for coding standards
4. Import Postman collection from docs/skillchain-postman.json

## Features to Try
- 👤 Create user profile
- 💼 Post job listing
- 🤖 Submit job application
- ⭐ View AI-ranked candidates
- 📊 Check skill verification scores

**Happy coding! 🚀**
