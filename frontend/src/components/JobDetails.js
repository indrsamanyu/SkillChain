import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobsAPI, applicationsAPI, mlAPI } from '../services/api';
import useAuthStore from '../store/authStore';
import { toast } from 'react-toastify';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [matchScore, setMatchScore] = useState(null);
  const [aiScores, setAiScores] = useState(null);

  // Application form state
  const [applicationData, setApplicationData] = useState({
    proposalText: '',
    bidAmount: '',
    bidCurrency: 'USD',
    estimatedDuration: '',
  });

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      const [jobResponse, aiScoresResponse] = await Promise.all([
        jobsAPI.getById(id),
        jobsAPI.getAIScores(id),
      ]);

      setJob(jobResponse.data.job);
      setAiScores(aiScoresResponse.data.aiScores);

      // Get match score if user is freelancer
      if (isAuthenticated && user?.role === 'freelancer') {
        try {
          const matchResponse = await jobsAPI.getMatchScore(id);
          setMatchScore(matchResponse.data.matchScore);
        } catch (error) {
          console.error('Failed to get match score:', error);
        }
      }
    } catch (error) {
      toast.error('Failed to load job details');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }

    if (user.role !== 'freelancer') {
      toast.error('Only freelancers can apply for jobs');
      return;
    }

    setApplying(true);
    try {
      await applicationsAPI.submit({
        jobId: id,
        ...applicationData,
        bidAmount: parseFloat(applicationData.bidAmount),
      });

      toast.success('Application submitted successfully!');
      navigate('/dashboard');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to submit application';
      toast.error(errorMessage);
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="loading">Loading job details...</div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="page">
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <p className="empty-state-text">Job not found</p>
        </div>
      </div>
    );
  }

  const expColor = {
    'Entry Level': '#10b981',
    'Intermediate': '#f59e0b',
    'Expert': '#ef4444'
  };

  const canApply = isAuthenticated && user?.role === 'freelancer' && job.status === 'open';

  return (
    <div className="page">
      <div className="page-header">
        <button className="btn btn-ghost back-btn" onClick={() => navigate('/jobs')}>
          ← Back to Jobs
        </button>
        <h1 className="page-title">{job.title}</h1>
        <p className="page-subtitle">{job.category}</p>
      </div>

      <div className="job-details-grid">
        {/* Main content */}
        <div className="job-details-main">
          {/* Job description */}
          <div className="card">
            <h2>Description</h2>
            <p className="job-description-full">{job.description}</p>
          </div>

          {/* Required skills */}
          {job.requiredSkills?.length > 0 && (
            <div className="card">
              <h2>Required Skills</h2>
              <div className="skills-grid">
                {job.requiredSkills.map((skill, i) => (
                  <div key={i} className="skill-item">
                    <span className="skill-name">{skill.skillName}</span>
                    <span className={`skill-level ${skill.proficiencyLevel}`}>
                      {skill.proficiencyLevel}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI Scores */}
          {aiScores && (
            <div className="card">
              <h2>AI Analysis</h2>
              <div className="ai-scores">
                <div className="score-item">
                  <span className="score-label">Relevance Score:</span>
                  <span className="score-value">{aiScores.relevanceScore}%</span>
                </div>
                <div className="score-item">
                  <span className="score-label">Complexity Score:</span>
                  <span className="score-value">{aiScores.complexityScore}%</span>
                </div>
              </div>
            </div>
          )}

          {/* Match Score for freelancers */}
          {matchScore !== null && (
            <div className="card">
              <h2>Your Match Score</h2>
              <div className="match-score-large">
                <div className="match-circle">
                  <span className="match-number">{matchScore}%</span>
                  <span className="match-text">Match</span>
                </div>
                <p className="match-description">
                  Based on your skills, experience, and ratings
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="job-details-sidebar">
          {/* Job info */}
          <div className="card">
            <h3>Job Details</h3>
            <div className="job-info">
              <div className="info-item">
                <span className="info-label">Budget:</span>
                <span className="info-value">
                  ${job.budget?.min}–${job.budget?.max} {job.budget?.currency}
                  {job.budget?.type === 'hourly' ? '/hr' : ' (fixed)'}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Duration:</span>
                <span className="info-value">{job.duration}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Experience:</span>
                <span
                  className="info-value"
                  style={{ color: expColor[job.experienceLevel] }}
                >
                  {job.experienceLevel}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Status:</span>
                <span className={`status-badge ${job.status}`}>
                  {job.status.replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>

          {/* Employer info */}
          {job.employer && (
            <div className="card">
              <h3>Posted by</h3>
              <div className="employer-info">
                <div className="employer-avatar">
                  {job.employer.profileImage ? (
                    <img src={job.employer.profileImage} alt="Employer" />
                  ) : (
                    <div className="avatar-placeholder">
                      {job.employer.firstName[0]}{job.employer.lastName[0]}
                    </div>
                  )}
                </div>
                <div className="employer-details">
                  <h4>{job.employer.firstName} {job.employer.lastName}</h4>
                  {job.employer.companyName && (
                    <p>{job.employer.companyName}</p>
                  )}
                  {job.employer.bio && (
                    <p className="employer-bio">{job.employer.bio}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Apply form */}
          {canApply && (
            <div className="card">
              <h3>Apply for this Job</h3>
              <form onSubmit={handleApply} className="apply-form">
                <div className="form-group">
                  <label className="form-label">Proposal</label>
                  <textarea
                    className="form-input"
                    placeholder="Tell the employer why you're the right fit..."
                    value={applicationData.proposalText}
                    onChange={(e) => setApplicationData({
                      ...applicationData,
                      proposalText: e.target.value
                    })}
                    required
                    rows={4}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Bid Amount</label>
                    <input
                      type="number"
                      className="form-input"
                      placeholder="500"
                      value={applicationData.bidAmount}
                      onChange={(e) => setApplicationData({
                        ...applicationData,
                        bidAmount: e.target.value
                      })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Currency</label>
                    <select
                      className="form-input"
                      value={applicationData.bidCurrency}
                      onChange={(e) => setApplicationData({
                        ...applicationData,
                        bidCurrency: e.target.value
                      })}
                    >
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Estimated Duration</label>
                  <select
                    className="form-input"
                    value={applicationData.estimatedDuration}
                    onChange={(e) => setApplicationData({
                      ...applicationData,
                      estimatedDuration: e.target.value
                    })}
                    required
                  >
                    <option value="">Select duration</option>
                    <option value="Less than 1 week">Less than 1 week</option>
                    <option value="1-2 weeks">1-2 weeks</option>
                    <option value="1 month">1 month</option>
                    <option value="3 months">3 months</option>
                    <option value="6 months">6 months</option>
                    <option value="Ongoing">Ongoing</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={applying}
                >
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
              </form>
            </div>
          )}

          {!isAuthenticated && (
            <div className="card">
              <h3>Ready to Apply?</h3>
              <p>Sign in or create an account to apply for this job.</p>
              <button
                className="btn btn-primary"
                onClick={() => navigate('/auth')}
              >
                Sign In to Apply
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobDetails;