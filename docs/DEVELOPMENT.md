# Development Guidelines - SkillChain

## Code Style and Standards

### JavaScript/Node.js
- Use ES6+ syntax
- Use async/await for asynchronous operations
- Meaningful variable and function names
- Comments for complex logic
- Keep functions small and focused

Example:
```javascript
// Good
async function getUserProfile(userId) {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  } catch (error) {
    console.error('Error fetching user:', error);
    throw error;
  }
}

// Bad
async function f(u) {
  let x = await User.findById(u);
  return x;
}
```

### React
- Use functional components with hooks
- Extract reusable components
- Use meaningful prop names
- Implement proper error boundaries

Example:
```jsx
// Good
function UserCard({ userId, onSelect }) {
  const [user, setUser] = React.useState(null);
  
  React.useEffect(() => {
    fetchUser(userId);
  }, [userId]);

  return (
    <div onClick={() => onSelect(user)}>
      {user?.name}
    </div>
  );
}

// Bad
function U({ u, o }) {
  return <div>{u}</div>;
}
```

### Python
- Follow PEP 8 conventions
- Use type hints where applicable
- Document functions with docstrings
- Use meaningful variable names

Example:
```python
# Good
def calculate_skill_score(
    years_experience: int,
    projects_completed: int,
    certifications: int,
    avg_rating: float
) -> int:
    """
    Calculate skill proficiency score.
    
    Args:
        years_experience: Years of experience in the skill
        projects_completed: Number of completed projects
        certifications: Number of relevant certifications
        avg_rating: Average rating received
    
    Returns:
        Skill score (0-100)
    """
    score = (years_experience * 5) + (projects_completed * 2)
    return min(max(score, 0), 100)

# Bad
def calc(x, y, z, r):
    return x * 5 + y * 2
```

## Project Structure

### Folder Organization
```
feature/
├── components/         # React components
├── controllers/        # Business logic (Backend)
├── models/            # Data models
├── routes/            # API routes
├── services/          # External services
├── utils/             # Helper functions
└── tests/             # Test files
```

### Naming Conventions
- **Files**: camelCase for components, snake_case for utilities
- **Constants**: UPPER_SNAKE_CASE
- **Classes**: PascalCase
- **Functions**: camelCase
- **Folders**: kebab-case

Example:
```
✓ userController.js
✓ jwt_utils.js
✓ user-profile/
✓ const API_URL = '...'
✓ class UserManager {}
✓ function getUserById() {}
```

## Commit Message Guidelines

### Format
```
type(scope): description

Body (optional)
```

### Types
- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Build, dependencies, etc.

### Examples
```
feat(auth): implement JWT token refresh
fix(job): correct job matching algorithm
docs(api): add endpoint documentation
refactor(user): simplify skill verification
test(job): add job search tests
```

## Testing

### Backend Tests
```bash
# Run tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run specific test file
npm test -- auth.test.js
```

### Frontend Tests
```bash
# Run tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run specific test
npm test Auth.test.js
```

### Test Structure
```javascript
describe('UserController', () => {
  describe('register', () => {
    it('should create a new user', async () => {
      // Arrange
      const userData = { ... };
      
      // Act
      const result = await userController.register(userData);
      
      // Assert
      expect(result).toBeDefined();
      expect(result.email).toBe(userData.email);
    });

    it('should throw error for duplicate email', async () => {
      // Test implementation
    });
  });
});
```

## Error Handling

### Backend
```javascript
// Always use try-catch for async operations
try {
  const user = await User.findById(id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }
} catch (error) {
  next(error);  // Pass to error handler middleware
}
```

### Frontend
```jsx
function UserProfile() {
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    fetchUser()
      .catch(err => {
        console.error(err);
        setError('Failed to load profile');
      });
  }, []);

  if (error) return <ErrorMessage message={error} />;
  return <Profile />;
}
```

## Security Best Practices

### Authentication
- ✅ Use JWT tokens for API authentication
- ✅ Hash passwords with bcrypt
- ✅ Set secure token expiry
- ✅ Validate all inputs

### API Security
- ✅ Implement rate limiting
- ✅ Use CORS properly
- ✅ Validate request data
- ✅ Use HTTPS in production

### Data Protection
- ✅ Don't expose sensitive data in logs
- ✅ Encrypt sensitive information
- ✅ Use environment variables for secrets
- ✅ Implement proper access control

## Performance Optimization

### Backend
```javascript
// Use indexes
userSchema.index({ email: 1 });

// Implement pagination
const limit = Math.min(req.query.limit || 10, 100);
const skip = (req.query.page - 1) * limit;

// Use projection to select specific fields
User.find({}, 'name email -_id');
```

### Frontend
```jsx
// Use React.memo for expensive components
const UserCard = React.memo(({ user }) => {
  return <div>{user.name}</div>;
});

// Lazy load routes
const Profile = React.lazy(() => import('./Profile'));

// Use useCallback for memoized functions
const handleClick = React.useCallback(() => {
  // handler code
}, [dependencies]);
```

## Documentation Requirements

### Function Documentation
```javascript
/**
 * Validate user email
 * @param {string} email - The email to validate
 * @returns {boolean} True if email is valid
 */
function validateEmail(email) {
  // implementation
}
```

### API Documentation
Document all endpoints with:
- HTTP method and path
- Request parameters
- Request body schema
- Response schema
- Error responses
- Example requests/responses

### Code Comments
```javascript
// Good: Explains WHY
// We need to check for duplicate emails because the database
// has a unique constraint on the email field
const existingUser = await User.findOne({ email });

// Bad: Explains WHAT (code already does this)
// Check if user exists
const existingUser = await User.findOne({ email });
```

## Code Review Checklist

- [ ] Code follows style guidelines
- [ ] Functions are well-documented
- [ ] Error handling is proper
- [ ] No hardcoded values
- [ ] Tests are included
- [ ] No console.log() in production code
- [ ] Proper input validation
- [ ] Security best practices followed
- [ ] Performance optimizations applied
- [ ] All dependencies are necessary

## Useful Development Commands

### Git
```bash
git log --oneline -10          # View recent commits
git status                      # Check file changes
git diff                        # View changes
git branch                      # List branches
git stash                       # Temporarily save changes
```

### Backend
```bash
npm run dev                     # Start in dev mode
npm test -- --watch            # Run tests in watch mode
npm run lint                    # Run linter
```

### ML Service
```bash
python -m pytest               # Run tests
python -m flask run            # Start Flask
python -c "import sklearn"     # Test imports
```

### Frontend
```bash
npm start                       # Start dev server
npm run build                   # Create production build
npm test -- --coverage         # Run tests with coverage
```

## Useful VS Code Extensions

- **ES7+ React/Redux/React-Native snippets**
- **Python**
- **Pylance**
- **MongoDB for VS Code**
- **REST Client**
- **Prettier - Code formatter**
- **ESLint**
- **Thunder Client** (API testing)

## Debugging Tips

### Network Requests
Use browser DevTools Network tab or:
```javascript
// Axios interceptor
axios.interceptors.response.use(
  response => {
    console.log('Response:', response);
    return response;
  },
  error => {
    console.error('Error:', error);
    return Promise.reject(error);
  }
);
```

### Database Queries
```javascript
// Enable Mongoose debugging
mongoose.set('debug', true);

// Check MongoDB in shell
db.users.find({ _id: ObjectId("...") });
```

### ML Model Testing
```python
# Test model locally
from models.ml_models import SkillAssessmentModel

model = SkillAssessmentModel()
score = model.assess_skill(5, 15, 2, 4.5)
print(f"Score: {score}")
```

---

**Remember**: Clean code is maintainable code. Always prioritize readability and simplicity.
