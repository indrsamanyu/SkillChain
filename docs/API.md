# API Documentation - SkillChain

## Base URLs

- **Backend**: `http://localhost:5000`
- **ML Service**: `http://localhost:5001`
- **Frontend**: `http://localhost:3000`

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Error description"
}
```

---

## Auth Endpoints

### Register User

**POST** `/api/auth/register`

Request body:
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "role": "freelancer",  // "freelancer" or "employer"
  "phone": "+1234567890",
  "location": {
    "country": "USA",
    "city": "New York",
    "timezone": "EST"
  }
}
```

Response (201):
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "freelancer"
  }
}
```

### Login

**POST** `/api/auth/login`

Request body:
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

Response (200):
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { ... }
}
```

### Get Current User

**GET** `/api/auth/me` (Protected)

Response (200):
```json
{
  "success": true,
  "user": { ... }
}
```

### Update Profile

**PUT** `/api/auth/profile` (Protected)

Request body:
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "bio": "Senior Full-stack Developer",
  "phone": "+1234567890",
  "profileImage": "https://..."
}
```

---

## User Endpoints

### Get All Freelancers

**GET** `/api/users/freelancers`

Query parameters:
- `page` (default: 1)
- `limit` (default: 10)
- `skill` - Filter by skill name
- `minRating` - Minimum rating threshold

Response (200):
```json
{
  "success": true,
  "count": 10,
  "total": 50,
  "page": 1,
  "pages": 5,
  "freelancers": [ ... ]
}
```

### Get User Profile

**GET** `/api/users/:id`

Response (200):
```json
{
  "success": true,
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "freelancer",
    "skills": [
      {
        "_id": "...",
        "name": "Python",
        "proficiency": "advanced",
        "verificationStatus": "verified",
        "verificationScore": 85,
        "yearsOfExperience": 5
      }
    ],
    "overallRating": 4.5,
    "completedJobs": 12
  }
}
```

### Add Skill

**POST** `/api/users/skills` (Protected - Freelancer only)

Request body:
```json
{
  "name": "Python",
  "proficiency": "advanced",
  "yearsOfExperience": 5
}
```

### Update Skill

**PUT** `/api/users/skills/:skillId` (Protected)

Request body:
```json
{
  "proficiency": "expert",
  "yearsOfExperience": 6
}
```

### Delete Skill

**DELETE** `/api/users/skills/:skillId` (Protected)

---

## Job Endpoints

### Get All Jobs

**GET** `/api/jobs`

Query parameters:
- `page` (default: 1)
- `limit` (default: 10)
- `category` - Filter by category
- `status` (default: "open")

Response (200):
```json
{
  "success": true,
  "count": 10,
  "total": 100,
  "page": 1,
  "pages": 10,
  "jobs": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Build a REST API",
      "description": "Need to build...",
      "category": "Web Development",
      "budget": {
        "min": 1000,
        "max": 5000,
        "currency": "USD",
        "type": "fixed"
      },
      "requiredSkills": [
        {
          "skillName": "Node.js",
          "proficiencyLevel": "advanced"
        }
      ],
      "status": "open",
      "proposalsCount": 5,
      "employer": {
        "_id": "...",
        "firstName": "Jane",
        "lastName": "Smith",
        "companyName": "TechCorp"
      },
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ]
}
```

### Get Job Details

**GET** `/api/jobs/:id`

Response (200):
```json
{
  "success": true,
  "job": { ... }
}
```

### Create Job

**POST** `/api/jobs` (Protected - Employer only)

Request body:
```json
{
  "title": "Build a REST API",
  "description": "Need to build a scalable REST API...",
  "category": "Web Development",
  "requiredSkills": [
    {
      "skillName": "Node.js",
      "proficiencyLevel": "advanced"
    },
    {
      "skillName": "MongoDB",
      "proficiencyLevel": "intermediate"
    }
  ],
  "budget": {
    "min": 1000,
    "max": 5000,
    "currency": "USD",
    "type": "fixed"
  },
  "duration": "1 month",
  "experienceLevel": "Intermediate"
}
```

### Update Job

**PUT** `/api/jobs/:id` (Protected - Employer only)

Request body:
```json
{
  "description": "Updated description...",
  "status": "in_progress"
}
```

### Delete Job

**DELETE** `/api/jobs/:id` (Protected - Employer only)

### Get Employer's Jobs

**GET** `/api/jobs/employer/my-jobs` (Protected - Employer only)

Query parameters:
- `page`, `limit`, `status`

---

## Application Endpoints

### Submit Application

**POST** `/api/applications` (Protected - Freelancer only)

Request body:
```json
{
  "jobId": "507f1f77bcf86cd799439011",
  "proposalText": "I have 5 years of Node.js experience...",
  "bidAmount": 2500,
  "bidCurrency": "USD",
  "estimatedDuration": "2 weeks",
  "attachments": ["resume.pdf"]
}
```

Response (201):
```json
{
  "success": true,
  "message": "Application submitted successfully",
  "application": {
    "_id": "...",
    "job": "...",
    "freelancer": "...",
    "proposalText": "...",
    "bidAmount": 2500,
    "status": "submitted",
    "aiScore": {
      "relevanceScore": 85,
      "skillMatchScore": 80,
      "overallScore": 82
    },
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

### Get My Applications

**GET** `/api/applications/my-applications` (Protected - Freelancer only)

Query parameters:
- `page`, `limit`, `status`

### Get Job Applications

**GET** `/api/applications/job/:jobId` (Protected - Employer only)

Query parameters:
- `page`, `limit`, `status`

Returns applications sorted by AI score.

### Accept Application

**PUT** `/api/applications/:applicationId/accept` (Protected - Employer only)

Response (200):
```json
{
  "success": true,
  "message": "Application accepted successfully",
  "application": { ... }
}
```

### Reject Application

**PUT** `/api/applications/:applicationId/reject` (Protected - Employer only)

Request body:
```json
{
  "feedback": "We found a better match for this role"
}
```

---

## ML Service Endpoints

All ML endpoints require `X-API-Key` header:

```
X-API-Key: dev_ml_service_key
```

### Skill Assessment

**POST** `/api/ml/skill-assessment`

Request body:
```json
{
  "skillName": "Python",
  "yearsExperience": 5,
  "projectsCompleted": 15,
  "certifications": 2,
  "avgRating": 4.5
}
```

Response (200):
```json
{
  "success": true,
  "skillName": "Python",
  "verificationScore": 85,
  "proficiencyLevel": "advanced",
  "confidence": 85
}
```

### Resume Parsing

**POST** `/api/ml/resume-parsing`

Request body:
```json
{
  "resumeText": "John Doe... 5 years Python experience...",
  "userId": "507f1f77bcf86cd799439011"
}
```

Response (200):
```json
{
  "success": true,
  "extractedSkills": ["Python", "JavaScript", "AWS"],
  "qualityScore": 78,
  "skillCount": 3,
  "resumeLength": 1500
}
```

### Job Recommendation

**POST** `/api/ml/job-recommendation`

Request body:
```json
{
  "freelancerId": "507f1f77bcf86cd799439011",
  "freelancerProfile": {
    "skills": [
      {"name": "Python", "proficiency": "advanced"},
      {"name": "AWS", "proficiency": "intermediate"}
    ],
    "overallRating": 4.5,
    "completedJobs": 12
  },
  "jobId": "507f1f77bcf86cd799439012",
  "jobRequirements": {
    "skills": [
      {"skillName": "Python", "proficiencyLevel": "advanced"}
    ],
    "experienceLevel": "Intermediate"
  }
}
```

Response (200):
```json
{
  "success": true,
  "recommendationScore": 85,
  "isRecommended": true,
  "reasoning": "Match score of 85% based on skills, experience, and ratings"
}
```

### Candidate Ranking

**POST** `/api/ml/candidate-ranking`

Request body:
```json
{
  "applicationId": "...",
  "jobId": "...",
  "freelancerId": "...",
  "freelancerProfile": { ... },
  "jobRequirements": { ... }
}
```

Response (200):
```json
{
  "success": true,
  "relevanceScore": 85,
  "skillMatchScore": 80,
  "ratingScore": 90,
  "overallScore": 82,
  "rank": "Excellent"
}
```

### Job Analysis

**POST** `/api/ml/job-analysis`

Request body:
```json
{
  "jobId": "...",
  "title": "Build a REST API",
  "description": "...",
  "requiredSkills": [...]
}
```

Response (200):
```json
{
  "success": true,
  "relevanceScore": 90,
  "complexityScore": 75,
  "estimatedBudgetRange": "Medium"
}
```

---

## Testing with Postman

1. Import the API collection into Postman
2. Set environment variables:
   - `base_url`: `http://localhost:5000`
   - `token`: Your JWT token (obtained after login)
   - `ml_api_key`: `dev_ml_service_key`

3. Test endpoints in order:
   - Register → Login → Get Me
   - Create Job → Get Jobs → Apply for Job
   - View Applications → Accept/Reject Application
