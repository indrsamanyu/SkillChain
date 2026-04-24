import React from 'react';
import { useNavigate } from 'react-router-dom';

const JobCard = ({ job, showMatchScore = false, matchScore = null }) => {
  const navigate = useNavigate();

  const expColor = {
    'Entry Level': '#10b981',
    'Intermediate': '#f59e0b',
    'Expert': '#ef4444'
  };

  const handleClick = () => {
    navigate(`/jobs/${job._id}`);
  };

  return (
    <div className="job-card" onClick={handleClick} style={{ cursor: 'pointer' }}>
      {/* Category pill */}
      <span className="job-category">{job.category}</span>

      <h2 className="job-title">{job.title}</h2>
      <p className="job-description">
        {job.description.length > 150
          ? `${job.description.substring(0, 150)}...`
          : job.description
        }
      </p>

      {/* Skills */}
      {job.requiredSkills?.length > 0 && (
        <div className="skill-tags">
          {job.requiredSkills.slice(0, 3).map((skill, i) => (
            <span key={i} className="skill-tag">
              {skill.skillName}
            </span>
          ))}
          {job.requiredSkills.length > 3 && (
            <span className="skill-tag">+{job.requiredSkills.length - 3} more</span>
          )}
        </div>
      )}

      {/* Match Score */}
      {showMatchScore && matchScore && (
        <div className="match-score">
          <span className="match-label">Match: </span>
          <span className={`match-value ${matchScore >= 70 ? 'high' : matchScore >= 40 ? 'medium' : 'low'}`}>
            {matchScore}%
          </span>
        </div>
      )}

      <div className="job-footer">
        <span className="job-budget">
          💰 ${job.budget?.min}–${job.budget?.max}
          <span className="budget-type">
            {job.budget?.type === 'hourly' ? '/hr' : ' fixed'}
          </span>
        </span>
        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          {job.duration && <span className="job-badge">⏱ {job.duration}</span>}
          {job.experienceLevel && (
            <span
              className="job-badge"
              style={{
                borderColor: expColor[job.experienceLevel],
                color: expColor[job.experienceLevel]
              }}
            >
              {job.experienceLevel}
            </span>
          )}
        </div>
      </div>

      {/* Employer info */}
      {job.employer && (
        <div className="job-employer">
          <span className="employer-name">
            {job.employer.firstName} {job.employer.lastName}
          </span>
          {job.employer.companyName && (
            <span className="company-name">at {job.employer.companyName}</span>
          )}
        </div>
      )}
    </div>
  );
};

export default JobCard;