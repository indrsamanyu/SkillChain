# SkillChain - Development & Setup Guide

## Prerequisites

Before you start, ensure you have installed:

1. **Node.js** (v14+) - [Download](https://nodejs.org/)
2. **Python** (v3.8+) - [Download](https://www.python.org/)
3. **MongoDB** (v4.4+) - [Download](https://www.mongodb.com/try/download/community)
4. **Git** - [Download](https://git-scm.com/)
5. **VS Code** (recommended IDE)

## Step 1: Environment Setup

### MongoDB Installation

#### Windows
1. Download MongoDB Community Edition
2. Run the installer and follow the setup wizard
3. MongoDB runs as a Windows Service by default

#### macOS
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

#### Linux (Ubuntu)
```bash
sudo apt-get install -y mongodb
sudo systemctl start mongodb
```

### Verify MongoDB
```bash
mongosh
# Should open the MongoDB shell
```

## Step 2: Backend Setup

### Clone and Navigate
```bash
cd d:\miniprojectsem4\backend
```

### Install Dependencies
```bash
npm install
```

### Configure Environment
```bash
# Copy the example env file
cp .env.example .env

# Edit .env with your settings if needed
# Default MongoDB URI: mongodb://localhost:27017/skillchain
```

### Run Backend
```bash
# Development mode with auto-reload
npm run dev

# Or regular start
npm start
```

The backend will start on `http://localhost:5000`

## Step 3: ML Service Setup

### Navigate to ML Service
```bash
cd d:\miniprojectsem4\ml_service
```

### Create Python Virtual Environment

#### Windows
```bash
python -m venv venv
venv\Scripts\activate
```

#### macOS/Linux
```bash
python3 -m venv venv
source venv/bin/activate
```

### Install Python Dependencies
```bash
pip install -r requirements.txt
```

### Run ML Service
```bash
python app.py
```

The ML service will start on `http://localhost:5001`

## Step 4: Frontend Setup

### Navigate to Frontend
```bash
cd d:\miniprojectsem4\frontend
```

### Install Dependencies
```bash
npm install
```

### Create Environment File
```bash
# Create .env.local if needed for environment variables
echo "REACT_APP_API_URL=http://localhost:5000" > .env.local
```

### Run Frontend
```bash
npm start
```

The frontend will open in your default browser at `http://localhost:3000`

## Step 5: Testing the Full Stack

### 1. Test Backend Health Check
```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "success": true,
  "message": "Backend server is running"
}
```

### 2. Test ML Service Health Check
```bash
curl http://localhost:5001/health
```

### 3. Test User Registration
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

### 4. Test Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

## Using Postman for API Testing

### 1. Import API Collection
- Download the Postman collection from `/docs/skillchain-postman-collection.json` (to be created)
- Open Postman → Import → Select the collection file

### 2. Set Environment Variables
Create a new environment in Postman with:
```
{
  "base_url": "http://localhost:5000",
  "ml_service_url": "http://localhost:5001",
  "api_key": "dev_ml_service_key",
  "frontend_url": "http://localhost:3000"
}
```

### 3. Run Sample Requests
- Start with Auth endpoints (Register, Login)
- Save the token from login response
- Use the token in subsequent protected requests

## Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Solution:**
- Ensure MongoDB is running
- Check MongoDB connection string in `.env`
- Verify MongoDB port (default: 27017)

### Port Already in Use
```
Error: listen EADDRINUSE :::5000
```

**Solution:**
```bash
# Windows
taskkill /PID <process_id> /F

# macOS/Linux
lsof -i :5000
kill -9 <process_id>
```

### Python Virtual Environment Issues

**Solution:**
```bash
# Deactivate current env
deactivate

# Remove venv and recreate
rm -rf venv  # Linux/macOS: rm -rf venv; Windows: rmdir /s venv
python -m venv venv
# Re-activate and reinstall dependencies
```

### Module Not Found Errors

**Backend:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Frontend:**
```bash
# Clear cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

**ML Service:**
```bash
# Ensure venv is activated
pip install --upgrade pip
pip install -r requirements.txt
```

## Development Workflow

### 1. Feature Development
```bash
# Create a new feature branch
git checkout -b feature/your-feature-name

# Make changes to code
# Test locally

# Commit changes
git add .
git commit -m "feat: description of changes"

# Push to remote
git push origin feature/your-feature-name
```

### 2. Testing
- Run unit tests for backend: `npm test`
- Test API endpoints using Postman
- Test frontend components in browser
- Verify ML models are functioning correctly

### 3. Code Quality
Ensure your code follows:
- **Backend**: Node.js/Express conventions
- **Frontend**: React best practices
- **ML**: Python PEP 8 standards

## Database Management

### MongoDB Commands

```bash
# Connect to MongoDB
mongosh

# View databases
show dbs

# Use skillchain database
use skillchain

# View collections
show collections

# View sample documents
db.users.findOne()
db.jobs.find().limit(5)

# Clear a collection
db.users.deleteMany({})
```

## Useful Commands

### Backend
```bash
# Install package
npm install <package-name>

# Install dev dependency
npm install --save-dev <package-name>

# Run linter (if configured)
npm run lint

# Run tests
npm test
```

### ML Service
```bash
# Add package to requirements
pip install <package-name>
pip freeze > requirements.txt

# Freeze current dependencies
pip freeze > requirements.txt
```

### Frontend
```bash
# Install package
npm install <package-name>

# Build for production
npm run build

# Analyze bundle size
npm run build -- --analyze
```

## Performance Tips

### Backend
- Use connection pooling for MongoDB
- Implement caching for frequently accessed data
- Use async/await properly to avoid blocking

### ML Service
- Load models once at startup
- Use batch processing for multiple predictions
- Cache model inference results

### Frontend
- Use React.memo for expensive components
- Implement lazy loading for routes
- Optimize bundle size with code splitting

## Deployment Preparation

### Environment Variables
Ensure all `.env` files are properly configured before deployment:
- Database credentials
- API keys
- JWT secrets
- CORS settings

### Production Build
```bash
# Frontend
npm run build

# This creates an optimized build in the `build` folder
```

### Docker (Optional)
Create Dockerfile for each service for containerization.

## Git Workflow

```bash
# Clone repository
git clone <repository-url>

# Create feature branch
git checkout -b feature/feature-name

# Make changes and commit
git add .
git commit -m "feat: description"

# Push changes
git push origin feature/feature-name

# Create Pull Request
# After review, merge to main
```

## Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [React Documentation](https://react.dev/)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [scikit-learn Documentation](https://scikit-learn.org/)

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the README.md for overview
3. Check API.md for endpoint details
4. Create an issue in the repository

---

**Happy Coding! 🚀**
