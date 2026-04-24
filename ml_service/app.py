from flask import Flask, request, jsonify
from functools import wraps
import json
from config.config import config
from models.ml_models import SkillAssessmentModel, ResumeParsingModel, JobRecommendationModel
import os

# Initialize Flask app
app = Flask(__name__)
app.config.from_object(config[os.getenv('FLASK_ENV', 'development')])

# Initialize ML models
skill_model = SkillAssessmentModel()
resume_model = ResumeParsingModel()
job_model = JobRecommendationModel()

# API Key validation middleware
def require_api_key(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        api_key = request.headers.get('X-API-Key')
        if not api_key or api_key != app.config['ML_SERVICE_KEY']:
            return jsonify({'success': False, 'message': 'Invalid API Key'}), 401
        return f(*args, **kwargs)
    return decorated_function

# Health check
@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'success': True,
        'message': 'ML Service is running',
        'status': 'OK'
    }), 200

# Skill Assessment API
@app.route('/api/ml/skill-assessment', methods=['POST'])
@require_api_key
def skill_assessment():
    """
    Assess skill proficiency level
    Request body:
    {
        "skillName": "Python",
        "yearsExperience": 5,
        "projectsCompleted": 15,
        "certifications": 2,
        "avgRating": 4.5
    }
    """
    try:
        data = request.json
        
        years_exp = data.get('yearsExperience', 0)
        projects = data.get('projectsCompleted', 0)
        certs = data.get('certifications', 0)
        rating = data.get('avgRating', 0)
        
        score = skill_model.assess_skill(years_exp, projects, certs, rating)
        proficiency = skill_model.get_proficiency_level(score)
        
        return jsonify({
            'success': True,
            'skillName': data.get('skillName'),
            'verificationScore': score,
            'proficiencyLevel': proficiency,
            'confidence': min(100, (years_exp * 5) + (projects * 2))
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

# Resume Parsing API
@app.route('/api/ml/resume-parsing', methods=['POST'])
@require_api_key
def resume_parsing():
    """
    Parse resume and extract skills
    Request body:
    {
        "resumeText": "...",
        "userId": "..."
    }
    """
    try:
        data = request.json
        resume_text = data.get('resumeText', '')
        
        result = resume_model.parse_resume(resume_text)
        
        return jsonify({
            'success': True,
            'extractedSkills': result['skills'],
            'qualityScore': result['score'],
            'skillCount': result['skillCount'],
            'resumeLength': result['resumeLength']
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

# Job Recommendation API
@app.route('/api/ml/job-recommendation', methods=['POST'])
@require_api_key
def job_recommendation():
    """
    Get job recommendations for a freelancer
    Request body:
    {
        "freelancerId": "...",
        "freelancerProfile": {
            "skills": [...],
            "overallRating": 4.5,
            "completedJobs": 20
        },
        "jobId": "..."
    }
    """
    try:
        data = request.json
        freelancer_profile = data.get('freelancerProfile', {})
        job_requirements = data.get('jobRequirements', {})
        
        match_score = job_model.calculate_match_score(freelancer_profile, job_requirements)
        
        return jsonify({
            'success': True,
            'recommendationScore': match_score,
            'isRecommended': match_score >= 60,
            'reasoning': f"Match score of {match_score}% based on skills, experience, and ratings"
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

# Candidate Ranking API
@app.route('/api/ml/candidate-ranking', methods=['POST'])
@require_api_key
def candidate_ranking():
    """
    Rank a candidate application for a job
    Request body:
    {
        "applicationId": "...",
        "jobId": "...",
        "freelancerId": "...",
        "freelancerProfile": {...},
        "jobRequirements": {...}
    }
    """
    try:
        data = request.json
        freelancer_profile = data.get('freelancerProfile', {})
        job_requirements = data.get('jobRequirements', {})
        
        # Calculate individual scores
        freelancer_skills = set([s['name'].lower() for s in freelancer_profile.get('skills', [])])
        required_skills = set([s['skillName'].lower() for s in job_requirements.get('skills', [])])
        
        matched_skills = len(freelancer_skills.intersection(required_skills))
        total_required = len(required_skills) if required_skills else 1
        
        relevance_score = (matched_skills / total_required * 100) if required_skills else 50
        skill_match_score = relevance_score
        rating_score = (freelancer_profile.get('overallRating', 0) / 5 * 100)
        
        overall_score = (
            (skill_match_score * 0.5) +
            (rating_score * 0.3) +
            (min(freelancer_profile.get('completedJobs', 0) * 5, 100) * 0.2)
        )
        
        return jsonify({
            'success': True,
            'relevanceScore': min(100, int(relevance_score)),
            'skillMatchScore': min(100, int(skill_match_score)),
            'ratingScore': min(100, int(rating_score)),
            'overallScore': min(100, int(overall_score)),
            'rank': 'Excellent' if overall_score >= 80 else 'Good' if overall_score >= 60 else 'Fair'
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

# Job Analysis API
@app.route('/api/ml/job-analysis', methods=['POST'])
@require_api_key
def job_analysis():
    """
    Analyze job for complexity and relevance
    Request body:
    {
        "jobId": "...",
        "title": "...",
        "description": "...",
        "requiredSkills": [...]
    }
    """
    try:
        data = request.json
        title = data.get('title', '')
        description = data.get('description', '')
        required_skills = data.get('requiredSkills', [])
        
        # Calculate complexity based on number of required skills and description length
        complexity_score = min(len(required_skills) * 15 + len(description.split()) * 0.1, 100)
        
        # Relevance score (always high for real jobs)
        relevance_score = 80 + (len(required_skills) * 2)
        relevance_score = min(relevance_score, 100)
        
        return jsonify({
            'success': True,
            'jobId': data.get('jobId'),
            'relevanceScore': int(relevance_score),
            'complexityScore': int(complexity_score),
            'estimatedBudgetRange': 'Medium' if complexity_score > 60 else 'Low',
            'message': f"Job with {len(required_skills)} required skills - {'Complex' if complexity_score > 60 else 'Moderate'} project"
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

if __name__ == '__main__':
    port = int(app.config['FLASK_PORT'])
    print(f"\n✅ SkillChain ML Service starting on http://localhost:{port}")
    app.run(debug=app.config['DEBUG'], port=port, host='0.0.0.0')
