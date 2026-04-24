import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobsAPI, applicationsAPI } from '../services/api';
import useAuthStore from '../store/authStore';
import JobCard from './JobCard';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  // Freelancer data
  const [myApplications, setMyApplications] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);

  // Employer data
  const [myJobs, setMyJobs] = useState([]);
  const [jobApplications, setJobApplications] = useState({});

  useEffect(() => {
    if (user?.role === 'freelancer') {
      fetchFreelancerData();
    } else if (user?.role === 'employer') {
      fetchEmployerData();
    }
  }, [user]);

  const fetchFreelancerData = async () => {
    try {
      setLoading(true);
      const [applicationsRes, jobsRes] = await Promise.all([
        applicationsAPI.getMyApplications(),
        jobsAPI.getAll({ limit: 6 }),
      ]);

      setMyApplications(applicationsRes.data.applications);
      setRecommendedJobs(jobsRes.data.jobs);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployerData = async () => {
    try {
      setLoading(true);
      const jobsRes = await jobsAPI.getEmployerJobs();
      setMyJobs(jobsRes.data.jobs);

      // Fetch applications for each job
      const applicationsPromises = jobsRes.data.jobs.map(job =>
        applicationsAPI.getJobApplications(job._id)
      );

      const applicationsResults = await Promise.all(applicationsPromises);
      const applicationsMap = {};
      applicationsResults.forEach((res, index) => {
        applicationsMap[jobsRes.data.jobs[index]._id] = res.data.applications;
      });

      setJobApplications(applicationsMap);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptApplication = async (applicationId, jobId) => {
    try {
      await applicationsAPI.accept(applicationId);
      toast.success('Application accepted!');
      fetchEmployerData(); // Refresh data
    } catch (error) {
      toast.error('Failed to accept application');
    }
  };

  const handleRejectApplication = async (applicationId, jobId, feedback) => {
    try {
      await applicationsAPI.reject(applicationId, { feedback });
      toast.success('Application rejected');
      fetchEmployerData(); // Refresh data
    } catch (error) {
      toast.error('Failed to reject application');
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="loading">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">
          Welcome back, {user?.firstName}! Here's your activity overview.
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="dashboard-tabs">
        <button
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        {user?.role === 'freelancer' && (
          <button
            className={`tab-btn ${activeTab === 'applications' ? 'active' : ''}`}
            onClick={() => setActiveTab('applications')}
          >
            My Applications
          </button>
        )}
        {user?.role === 'employer' && (
          <>
            <button
              className={`tab-btn ${activeTab === 'jobs' ? 'active' : ''}`}
              onClick={() => setActiveTab('jobs')}
            >
              My Jobs
            </button>
            <button
              className={`tab-btn ${activeTab === 'applications' ? 'active' : ''}`}
              onClick={() => setActiveTab('applications')}
            >
              Applications
            </button>
          </>
        )}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="dashboard-overview">
          {user?.role === 'freelancer' && (
            <div className="overview-grid">
              <div className="overview-card">
                <h3>Active Applications</h3>
                <div className="stat-number">
                  {myApplications.filter(app => app.status === 'submitted').length}
                </div>
                <p>Applications pending review</p>
              </div>

              <div className="overview-card">
                <h3>Accepted Jobs</h3>
                <div className="stat-number">
                  {myApplications.filter(app => app.status === 'accepted').length}
                </div>
                <p>Jobs you've been hired for</p>
              </div>

              <div className="overview-card">
                <h3>Recommended Jobs</h3>
                <div className="stat-number">{recommendedJobs.length}</div>
                <p>Jobs that match your skills</p>
              </div>
            </div>
          )}

          {user?.role === 'employer' && (
            <div className="overview-grid">
              <div className="overview-card">
                <h3>Active Jobs</h3>
                <div className="stat-number">
                  {myJobs.filter(job => job.status === 'open').length}
                </div>
                <p>Open job postings</p>
              </div>

              <div className="overview-card">
                <h3>Total Applications</h3>
                <div className="stat-number">
                  {Object.values(jobApplications).reduce((sum, apps) => sum + apps.length, 0)}
                </div>
                <p>Applications received</p>
              </div>

              <div className="overview-card">
                <h3>Jobs in Progress</h3>
                <div className="stat-number">
                  {myJobs.filter(job => job.status === 'in_progress').length}
                </div>
                <p>Active projects</p>
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="quick-actions">
            <h3>Quick Actions</h3>
            <div className="action-buttons">
              <button
                className="btn btn-primary"
                onClick={() => navigate('/jobs')}
              >
                Browse Jobs
              </button>
              {user?.role === 'employer' && (
                <button
                  className="btn btn-secondary"
                  onClick={() => navigate('/post-job')}
                >
                  Post New Job
                </button>
              )}
              <button
                className="btn btn-ghost"
                onClick={() => navigate('/profile')}
              >
                Update Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Freelancer Applications Tab */}
      {activeTab === 'applications' && user?.role === 'freelancer' && (
        <div className="applications-list">
          <h2>My Applications</h2>
          {myApplications.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📄</div>
              <p className="empty-state-text">You haven't applied to any jobs yet</p>
              <button
                className="btn btn-primary"
                onClick={() => navigate('/jobs')}
              >
                Browse Jobs
              </button>
            </div>
          ) : (
            <div className="applications-grid">
              {myApplications.map(application => (
                <div key={application._id} className="application-card">
                  <div className="application-header">
                    <h3>{application.job.title}</h3>
                    <span className={`status-badge ${application.status}`}>
                      {application.status}
                    </span>
                  </div>

                  <div className="application-details">
                    <p><strong>Bid:</strong> ${application.bidAmount} {application.bidCurrency}</p>
                    <p><strong>Duration:</strong> {application.estimatedDuration}</p>
                    <p><strong>Applied:</strong> {new Date(application.createdAt).toLocaleDateString()}</p>
                  </div>

                  {application.aiScore && (
                    <div className="ai-score">
                      <span>AI Score: {application.aiScore.overallScore}/100</span>
                    </div>
                  )}

                  {application.feedback && (
                    <div className="application-feedback">
                      <strong>Feedback:</strong> {application.feedback}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Employer Jobs Tab */}
      {activeTab === 'jobs' && user?.role === 'employer' && (
        <div className="jobs-list">
          <div className="section-header">
            <h2>My Jobs</h2>
            <button
              className="btn btn-primary"
              onClick={() => navigate('/post-job')}
            >
              Post New Job
            </button>
          </div>

          {myJobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">💼</div>
              <p className="empty-state-text">You haven't posted any jobs yet</p>
              <button
                className="btn btn-primary"
                onClick={() => navigate('/post-job')}
              >
                Post Your First Job
              </button>
            </div>
          ) : (
            <div className="job-grid">
              {myJobs.map(job => (
                <div key={job._id} className="job-card employer-job-card">
                  <span className="job-category">{job.category}</span>
                  <h2 className="job-title">{job.title}</h2>
                  <p className="job-description">{job.description.substring(0, 100)}...</p>

                  <div className="job-stats">
                    <span className="stat">📄 {job.proposalsCount} applications</span>
                    <span className={`status-badge ${job.status}`}>
                      {job.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="job-actions">
                    <button
                      className="btn btn-secondary btn-small"
                      onClick={() => navigate(`/jobs/${job._id}`)}
                    >
                      View Details
                    </button>
                    <button
                      className="btn btn-ghost btn-small"
                      onClick={() => setActiveTab('applications')}
                    >
                      View Applications
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Employer Applications Tab */}
      {activeTab === 'applications' && user?.role === 'employer' && (
        <div className="employer-applications">
          <h2>Job Applications</h2>

          {myJobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📄</div>
              <p className="empty-state-text">No applications yet</p>
            </div>
          ) : (
            myJobs.map(job => (
              <div key={job._id} className="job-applications-section">
                <h3>{job.title}</h3>
                <p className="job-subtitle">{job.proposalsCount} applications</p>

                {jobApplications[job._id]?.length === 0 ? (
                  <p className="no-applications">No applications received yet.</p>
                ) : (
                  <div className="applications-list">
                    {jobApplications[job._id]?.map(application => (
                      <div key={application._id} className="application-card">
                        <div className="application-header">
                          <div className="applicant-info">
                            <h4>{application.freelancer.firstName} {application.freelancer.lastName}</h4>
                            <p>Rating: {application.freelancer.overallRating}/5</p>
                          </div>
                          <div className="application-meta">
                            <span className={`status-badge ${application.status}`}>
                              {application.status}
                            </span>
                            {application.aiScore && (
                              <span className="ai-score-badge">
                                AI Score: {application.aiScore.overallScore}/100
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="application-content">
                          <p className="proposal-text">{application.proposalText}</p>
                          <div className="application-details">
                            <span>Bid: ${application.bidAmount} {application.bidCurrency}</span>
                            <span>Duration: {application.estimatedDuration}</span>
                          </div>
                        </div>

                        {application.status === 'submitted' && (
                          <div className="application-actions">
                            <button
                              className="btn btn-success btn-small"
                              onClick={() => handleAcceptApplication(application._id, job._id)}
                            >
                              Accept
                            </button>
                            <button
                              className="btn btn-danger btn-small"
                              onClick={() => {
                                const feedback = prompt('Feedback for rejection (optional):');
                                handleRejectApplication(application._id, job._id, feedback);
                              }}
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;