# SkillChain – AI Verified Freelance Ecosystem

**SkillChain** is a full-stack web application that revolutionizes the freelance marketplace through AI-powered skill verification, intelligent candidate ranking, and advanced job matching.

## 🎯 Project Overview

SkillChain leverages artificial intelligence and machine learning to:
- Verify freelancer skills through AI assessment models
- Rank candidates based on relevance and fit
- Match jobs with qualified freelancers automatically
- Provide data-driven insights for both employers and freelancers

## 📋 Table of Contents

- [System Architecture](#system-architecture)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Directory Structure](#directory-structure)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Features](#features)
- [Development Roadmap](#development-roadmap)

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                         │
│              (Port 3000 - User Interface)                   │
└────────────────────┬────────────────────────────────────────┘
                     │ HTTP/REST
                     ↓
┌─────────────────────────────────────────────────────────────┐
│              BACKEND (Node.js/Express)                      │
│              (Port 5000 - Core APIs)                        │
│  ├── Authentication & Authorization (JWT)                   │
│  ├── User Management                                        │
│  ├── Job Management                                         │
│  └── Application Handling                                   │
└─────────────────────┬────────────────────────────────────────┘
                      │ HTTP/REST
                      ↓
┌──────────────────────────────────────┐  ┌─────────────────┐
│   ML SERVICE (Flask)                 │  │ DATABASE        │
│   (Port 5001 - ML/AI APIs)           │  │ (MongoDB)       │
│  ├── Skill Assessment                │  │                 │
│  ├── Resume Parsing                  │  │ Collections:    │
│  ├── Job Recommendation              │  │ - Users         │
│  └── Candidate Ranking               │  │ - Jobs          │
└──────────────────────────────────────┘  │ - Applications  │
                                           │ - Reviews       │
                                           └─────────────────┘
```

## 💻 Tech Stack

### Frontend
- **React 18** - UI framework
- **React Router** - Navigation
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **Zustand** - State management

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password encryption

### AI/ML Service
- **Flask** - Web framework
- **scikit-learn** - ML algorithms
- **pandas** - Data manipulation
- **numpy** - Numerical computing
- **joblib** - Model serialization

### Development Tools
- **Git** - Version control
- **Postman** - API testing
- **VS Code** - IDE
- **Docker** - Containerization (optional)

## 📦 Installation

### Prerequisites
- Node.js (v14+)
- Python (v3.8+)
- MongoDB (v4.4+)
- npm or yarn
- Git

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and configuration
npm run dev
```

### ML Service Setup

```bash
cd ml_service
python -m venv venv

# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
python app.py
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

## 📁 Directory Structure

```
skillchain/
├── backend/
│   ├── src/
│   │   ├── config/           # Configuration files
│   │   ├── controllers/      # Business logic
│   │   ├── models/           # Mongoose schemas
│   │   ├── routes/           # API endpoints
│   │   ├── middleware/       # Auth, error handling
│   │   ├── services/         # External service calls
│   │   └── utils/            # Helper functions
│   ├── package.json
│   ├── index.js              # Server entry point
│   ├── .env                  # Environment variables
│   └── .env.example          # Example env file
│
├── ml_service/
│   ├── app.py                # Flask app entry point
│   ├── config/
│   │   └── config.py         # Configuration
│   ├── models/
│   │   └── ml_models.py      # ML models
│   ├── requirements.txt       # Python dependencies
│   ├── .env                  # Environment variables
│   └── data/                 # Data files
│
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   ├── pages/            # Page components
│   │   ├── store/            # Zustand store
│   │   ├── services/         # API calls
│   │   ├── App.js           # Main component
│   │   └── index.js         # Entry point
│   ├── public/               # Static files
│   ├── package.json
│   └── .env.local            # Local environment
│
└── docs/
    ├── API.md                # API documentation
    ├── SETUP.md              # Setup guide
    └── DEVELOPMENT.md        # Development guidelines
```

## 🚀 Running the Application

### Development Mode (All Services)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# Runs on http://localhost:5000
```

**Terminal 2 - ML Service:**
```bash
cd ml_service
source venv/bin/activate  # Windows: venv\Scripts\activate
python app.py
# Runs on http://localhost:5001
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm start
# Runs on http://localhost:3000
```

### MongoDB Setup

Ensure MongoDB is running:

```bash
# On Windows (if installed as service)
# MongoDB runs automatically

# On macOS/Linux
brew services start mongodb-community
# or
mongod
```

## 📚 API Documentation

### Authentication Endpoints

```
POST   /api/auth/register    - Register new user
POST   /api/auth/login       - Login user
GET    /api/auth/me          - Get current user (protected)
PUT    /api/auth/profile     - Update profile (protected)
```

### User Endpoints

```
GET    /api/users/freelancers              - Get all freelancers
GET    /api/users/:id                      - Get user profile
POST   /api/users/skills                   - Add skill (protected)
PUT    /api/users/skills/:skillId          - Update skill (protected)
DELETE /api/users/skills/:skillId          - Delete skill (protected)
```

### Job Endpoints

```
GET    /api/jobs                           - Get all jobs
GET    /api/jobs/:id                       - Get job details
POST   /api/jobs                           - Create job (protected, employer)
PUT    /api/jobs/:id                       - Update job (protected, employer)
DELETE /api/jobs/:id                       - Delete job (protected, employer)
GET    /api/jobs/employer/my-jobs          - Get employer's jobs (protected)
```

### Application Endpoints

```
POST   /api/applications                   - Submit application (protected, freelancer)
GET    /api/applications/my-applications   - Get my applications (protected, freelancer)
GET    /api/applications/job/:jobId        - Get job applications (protected, employer)
PUT    /api/applications/:applicationId/accept  - Accept application (protected, employer)
PUT    /api/applications/:applicationId/reject  - Reject application (protected, employer)
```

### ML Service Endpoints

```
POST   /api/ml/skill-assessment            - Assess skill proficiency
POST   /api/ml/resume-parsing              - Parse resume for skills
POST   /api/ml/job-recommendation          - Get job recommendations
POST   /api/ml/candidate-ranking           - Rank candidate for job
POST   /api/ml/job-analysis                - Analyze job complexity
```

## ✨ Features

### For Freelancers
- ✅ Create comprehensive profiles with skills and certifications
- ✅ AI-powered skill verification and assessment
- ✅ Browse and apply for jobs matching your skills
- ✅ View application status and feedback
- ✅ Track completed jobs and ratings
- ✅ Build portfolio with project links

### For Employers
- ✅ Post and manage job listings
- ✅ Review AI-ranked candidate proposals
- ✅ Evaluate freelancer profiles with AI-verified skills
- ✅ Accept or reject applications with feedback
- ✅ Rate and review completed work
- ✅ Access job analytics and insights

### AI/ML Features
- 🤖 **Skill Assessment**: AI evaluates proficiency levels based on experience
- 📄 **Resume Parsing**: Extract skills and information from resumes
- 🎯 **Job Matching**: Intelligent algorithm matches jobs to freelancers
- 📊 **Candidate Ranking**: Rank applications based on multiple factors
- 💡 **Job Analysis**: Analyze job complexity and requirements

## 🛣️ Development Roadmap

### Phase 1 (Current)
- [x] Backend API setup with Express
- [x] MongoDB database configuration
- [x] Authentication & Authorization (JWT)
- [x] Frontend scaffolding with React
- [x] ML Service with Flask
- [ ] User interface components
- [ ] API integration testing

### Phase 2
- [ ] Advanced skill verification (video assessment)
- [ ] Real-time chat system
- [ ] Payment integration
- [ ] Advanced analytics dashboard
- [ ] Mobile app (React Native)

### Phase 3
- [ ] Automated dispute resolution
- [ ] Blockchain for skill badges
- [ ] Video interview integration
- [ ] Advanced ML recommendations
- [ ] Enterprise API

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- API key validation for ML service
- Input validation and sanitization
- CORS configuration
- Helmet.js for HTTP headers
- Environment variable protection

## 📞 Support & Contribution

For issues, feature requests, or contributions, please create an issue or pull request.

## 📄 License

This project is licensed under the MIT License.

---

**Built with ❤️ by SkillChain Team**
