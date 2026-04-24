import joblib
import numpy as np
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
import os

class SkillAssessmentModel:
    """Model for assessing skill proficiency levels based on various factors"""
    
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.load_or_train_model()
    
    def load_or_train_model(self):
        """Load pre-trained model or train a new one"""
        model_path = os.path.join(os.path.dirname(__file__), 'skill_assessment_model.pkl')
        
        if os.path.exists(model_path):
            try:
                self.model = joblib.load(model_path)
                print("✅ Skill Assessment Model loaded from disk")
            except:
                self._train_model()
        else:
            self._train_model()
    
    def _train_model(self):
        """Train a basic skill assessment model"""
        # Dummy training data - years experience, projects completed, certifications, reviews
        X_train = np.array([
            [0.5, 1, 0, 2.0],    # beginner
            [1.5, 3, 1, 3.0],    # beginner-intermediate
            [3.0, 8, 2, 3.5],    # intermediate
            [5.0, 15, 3, 4.0],   # intermediate-advanced
            [8.0, 30, 5, 4.5],   # advanced
            [10.0, 50, 8, 5.0],  # expert
        ])
        
        y_train = np.array([20, 40, 60, 75, 85, 95])  # skill scores
        
        self.model = RandomForestClassifier(n_estimators=100, random_state=42)
        self.model.fit(X_train, y_train)
        
        # Save model
        model_path = os.path.join(os.path.dirname(__file__), 'skill_assessment_model.pkl')
        joblib.dump(self.model, model_path)
        print("✅ Skill Assessment Model trained and saved")
    
    def assess_skill(self, years_experience, projects_completed, certifications, avg_rating):
        """
        Assess skill proficiency level
        Returns: skill_score (0-100)
        """
        try:
            features = np.array([[years_experience, projects_completed, certifications, avg_rating]])
            score = self.model.predict(features)[0]
            
            # Normalize score to 0-100
            score = min(max(int(score), 0), 100)
            return score
        except:
            # Fallback scoring if model fails
            score = (years_experience * 5) + (projects_completed * 2) + (certifications * 10) + (avg_rating * 10)
            return min(max(int(score), 0), 100)
    
    def get_proficiency_level(self, score):
        """Get proficiency level from score"""
        if score < 30:
            return 'beginner'
        elif score < 60:
            return 'intermediate'
        elif score < 85:
            return 'advanced'
        else:
            return 'expert'


class ResumeParsingModel:
    """Model for parsing and extracting information from resumes"""
    
    def __init__(self):
        self.skill_keywords = {
            'Python': ['python', 'py', 'django', 'flask', 'fastapi'],
            'JavaScript': ['javascript', 'js', 'node', 'react', 'vue', 'angular'],
            'Java': ['java', 'spring', 'maven'],
            'C++': ['c++', 'cpp', 'c#', 'csharp'],
            'SQL': ['sql', 'mysql', 'postgres', 'postgresql', 'oracle'],
            'AWS': ['aws', 'amazon web services', 's3', 'ec2', 'lambda'],
            'Docker': ['docker', 'kubernetes', 'k8s'],
            'Machine Learning': ['ml', 'machine learning', 'deep learning', 'tensorflow', 'pytorch'],
        }
    
    def parse_resume(self, resume_text):
        """
        Extract skills and information from resume text
        Returns: dict with extracted information
        """
        if not resume_text:
            return {'skills': [], 'score': 0}
        
        resume_lower = resume_text.lower()
        extracted_skills = []
        
        for skill, keywords in self.skill_keywords.items():
            for keyword in keywords:
                if keyword in resume_lower:
                    extracted_skills.append(skill)
                    break
        
        # Remove duplicates while preserving order
        extracted_skills = list(dict.fromkeys(extracted_skills))
        
        # Calculate resume quality score
        score = min(len(extracted_skills) * 10 + len(resume_text.split()) * 0.01, 100)
        
        return {
            'skills': extracted_skills,
            'score': int(score),
            'skillCount': len(extracted_skills),
            'resumeLength': len(resume_text),
        }


class JobRecommendationModel:
    """Model for recommending jobs to freelancers"""
    
    def __init__(self):
        self.skill_match_weight = 0.4
        self.rating_weight = 0.3
        self.budget_weight = 0.2
        self.experience_weight = 0.1
    
    def calculate_match_score(self, freelancer_profile, job_requirements):
        """
        Calculate match score between freelancer and job
        Returns: match_score (0-100)
        """
        try:
            freelancer_skills = set([s['name'].lower() for s in freelancer_profile.get('skills', [])])
            required_skills = set([s['skillName'].lower() for s in job_requirements.get('skills', [])])
            
            # Skill matching
            if required_skills:
                matched_skills = len(freelancer_skills.intersection(required_skills))
                skill_score = (matched_skills / len(required_skills)) * 100
            else:
                skill_score = 50
            
            # Rating score
            rating = freelancer_profile.get('overallRating', 0)
            rating_score = (rating / 5) * 100 if rating else 50
            
            # Experience level matching
            experience_level = job_requirements.get('experienceLevel', 'Intermediate')
            completed_jobs = freelancer_profile.get('completedJobs', 0)
            
            if experience_level == 'Entry Level':
                experience_score = 100
            elif experience_level == 'Intermediate':
                experience_score = min(completed_jobs * 10, 100)
            else:  # Expert
                experience_score = 100 if completed_jobs > 20 else min(completed_jobs * 5, 100)
            
            # Calculate weighted score
            total_score = (
                (skill_score * self.skill_match_weight) +
                (rating_score * self.rating_weight) +
                (experience_score * self.experience_weight) +
                (70 * self.budget_weight)  # Default budget compatibility
            )
            
            return min(int(total_score), 100)
        except Exception as e:
            print(f"Error in match calculation: {e}")
            return 0
