import React, { useState, useEffect, useCallback } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from 'react-router-dom';
import axios from 'axios';
import JobForm from './components/JobForm';
import Profile from './components/Profile';
import useAuthStore from './store/authStore';

const API = 'http://localhost:5000/api';

/* ══════════════════════════════════════════════
   NAVBAR
══════════════════════════════════════════════ */
function NavBar({ isAuthenticated, user, onLogout }) {
  const navigate = useNavigate();
  return (
    <nav className="nav">
      <div className="nav-inner">
        <span className="nav-brand" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
          ⛓ SkillChain
        </span>
        <div className="nav-links">
          <button className="btn btn-ghost" onClick={() => navigate('/jobs')}>Browse Jobs</button>
          <button className="btn btn-ghost" onClick={() => navigate(isAuthenticated ? '/post-job' : '/auth')}>Post a Job</button>
          {isAuthenticated ? (
            <>
              <button className="btn btn-ghost" onClick={() => navigate('/dashboard')}>Dashboard</button>
              <button className="btn btn-ghost" onClick={() => navigate('/profile')}>{user?.firstName || 'Profile'}</button>
              <button className="btn btn-danger" onClick={onLogout}>Logout</button>
            </>
          ) : (
            <button className="btn btn-primary" onClick={() => navigate('/auth')}>Login</button>
          )}
        </div>
      </div>
    </nav>
  );
}

/* ══════════════════════════════════════════════
   AUTH PAGE  (Login + Register)
══════════════════════════════════════════════ */
function Authentication({ onLoginSuccess }) {
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [regData, setRegData] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '', role: 'freelancer' });

  const handleLogin = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const res = await axios.post(`${API}/auth/login`, loginData);
      localStorage.setItem('token', res.data.token);
      onLoginSuccess(res.data.token);
      navigate('/jobs');
    } catch (err) { setError(err.response?.data?.message || 'Login failed.'); }
    finally { setLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault(); setError(''); 
    if (regData.password !== regData.confirmPassword) { setError('Passwords do not match.'); return; }
    setLoading(true);
    try {
      const { confirmPassword, ...payload } = regData;
      const res = await axios.post(`${API}/auth/register`, payload);
      localStorage.setItem('token', res.data.token);
      onLoginSuccess(res.data.token);
      navigate('/jobs');
    } catch (err) {
      const d = err.response?.data;
      setError((d?.errors?.length ? d.errors.join(', ') : null) || d?.message || 'Registration failed.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">⛓</div>
          <h1 className="auth-title">SkillChain</h1>
          <p className="auth-subtitle">{mode === 'login' ? 'Welcome back! Sign in to continue.' : 'Create your account to get started.'}</p>
        </div>
        <div className="auth-tabs">
          <button className={`auth-tab ${mode === 'login' ? 'auth-tab-active' : ''}`} onClick={() => { setMode('login'); setError(''); }}>Login</button>
          <button className={`auth-tab ${mode === 'register' ? 'auth-tab-active' : ''}`} onClick={() => { setMode('register'); setError(''); }}>Register</button>
        </div>
        {error && <div className="auth-error">⚠️ {error}</div>}
        {mode === 'login' && (
          <form className="auth-form" onSubmit={handleLogin}>
            <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" placeholder="you@example.com" value={loginData.email} onChange={e => setLoginData({...loginData, email: e.target.value})} required /></div>
            <div className="form-group"><label className="form-label">Password</label><input className="form-input" type="password" placeholder="••••••••" value={loginData.password} onChange={e => setLoginData({...loginData, password: e.target.value})} required /></div>
            <button className="btn btn-primary auth-submit" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign In'}</button>
          </form>
        )}
        {mode === 'register' && (
          <form className="auth-form" onSubmit={handleRegister}>
            <div className="form-row">
              <div className="form-group"><label className="form-label">First Name</label><input className="form-input" type="text" placeholder="John" value={regData.firstName} onChange={e => setRegData({...regData, firstName: e.target.value})} required /></div>
              <div className="form-group"><label className="form-label">Last Name</label><input className="form-input" type="text" placeholder="Doe" value={regData.lastName} onChange={e => setRegData({...regData, lastName: e.target.value})} required /></div>
            </div>
            <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" placeholder="you@example.com" value={regData.email} onChange={e => setRegData({...regData, email: e.target.value})} required /></div>
            <div className="form-group"><label className="form-label">I am a…</label>
              <select className="form-input" value={regData.role} onChange={e => setRegData({...regData, role: e.target.value})}>
                <option value="freelancer">Freelancer</option>
                <option value="employer">Employer / Client</option>
              </select>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Password</label><input className="form-input" type="password" placeholder="••••••••" value={regData.password} onChange={e => setRegData({...regData, password: e.target.value})} required /></div>
              <div className="form-group"><label className="form-label">Confirm Password</label><input className="form-input" type="password" placeholder="••••••••" value={regData.confirmPassword} onChange={e => setRegData({...regData, confirmPassword: e.target.value})} required /></div>
            </div>
            <button className="btn btn-primary auth-submit" type="submit" disabled={loading}>{loading ? 'Creating account…' : 'Create Account'}</button>
          </form>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   HOME PAGE  (Landing / Hero)
══════════════════════════════════════════════ */
function HomePage() {
  const navigate = useNavigate();
  return (
    <div className="home-wrapper">
      {/* Hero */}
      <section className="hero">
        <div className="hero-badge">⛓ Blockchain-Powered Freelancing</div>
        <h1 className="hero-title">
          Find Your Next <span className="hero-accent">Dream Job</span><br />on SkillChain
        </h1>
        <p className="hero-subtitle">
          Connect with top clients, get paid securely on-chain, and build a
          verified reputation that follows you everywhere.
        </p>
        <div className="hero-actions">
          <button
            id="find-job-btn"
            className="btn btn-primary hero-cta"
            onClick={() => navigate('/jobs')}
          >
            🔍 Find Jobs
          </button>
          <button
            className="btn btn-ghost hero-cta"
            onClick={() => navigate('/auth')}
          >
            Post a Job
          </button>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-row">
        {[
          { value: '12,000+', label: 'Active Jobs' },
          { value: '45,000+', label: 'Freelancers' },
          { value: '$2.4M+', label: 'Paid Out' },
          { value: '98%', label: 'Satisfaction' },
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <span className="stat-value">{s.value}</span>
            <span className="stat-label">{s.label}</span>
          </div>
        ))}
      </section>

      {/* Features */}
      <section className="features-row">
        {[
          { icon: '🔒', title: 'Secure Payments', desc: 'Smart-contract escrow ensures you always get paid.' },
          { icon: '✅', title: 'Verified Skills', desc: 'On-chain credential proofs you can trust.' },
          { icon: '⚡', title: 'Instant Matching', desc: 'AI pairs you with the best opportunities instantly.' },
        ].map((f) => (
          <div key={f.title} className="feature-card">
            <div className="feature-icon">{f.icon}</div>
            <h3 className="feature-title">{f.title}</h3>
            <p className="feature-desc">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* Explore / Navigation cards */}
      <section className="explore-section">
        <h2 className="explore-heading">Explore SkillChain</h2>
        <p className="explore-sub">Everything you need to grow your freelance career</p>
        <div className="explore-grid">
          {[
            { icon: '🔍', title: 'Browse Jobs',    desc: 'Discover hundreds of verified freelance opportunities.',      path: '/jobs' },
            { icon: '📝', title: 'Post a Job',     desc: 'Hire top talent and manage projects on-chain.',             path: '/post-job' },
            { icon: '📊', title: 'Dashboard',      desc: 'Track your proposals, earnings, and active contracts.',      path: '/dashboard' },
            { icon: '👤', title: 'Your Profile',   desc: 'Showcase your skills and build a verifiable reputation.',   path: '/profile' },
          ].map((card) => (
            <div
              key={card.title}
              className="explore-card"
              onClick={() => navigate(card.path)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate(card.path)}
            >
              <div className="explore-card-icon">{card.icon}</div>
              <h3 className="explore-card-title">{card.title}</h3>
              <p className="explore-card-desc">{card.desc}</p>
              <span className="explore-card-arrow">→</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ══════════════════════════════════════════════
   HELPERS
══════════════════════════════════════════════ */
const authHeader = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

const ScoreBar = ({ label, score, color = '#7c3aed' }) => (
  <div className="score-bar-wrap">
    <div className="score-bar-label"><span>{label}</span><span style={{ color }}>{score}%</span></div>
    <div className="score-bar-track"><div className="score-bar-fill" style={{ width: `${score}%`, background: color }} /></div>
  </div>
);

const matchColor = (s) => s >= 70 ? '#10b981' : s >= 40 ? '#f59e0b' : '#ef4444';

/* ══════════════════════════════════════════════
   DASHBOARD
══════════════════════════════════════════════ */
function Dashboard({ user }) {
  const [applications, setApplications] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [candidates, setCandidates] = useState({ jobId: null, jobTitle: '', list: [] });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    if (user.role === 'freelancer') {
      axios.get(`${API}/applications/my-applications`, { headers: authHeader() })
        .then(r => setApplications(r.data.applications || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      axios.get(`${API}/jobs/employer/my-jobs`, { headers: authHeader() })
        .then(r => setMyJobs(r.data.jobs || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [user]);

  const loadCandidates = async (job) => {
    try {
      const r = await axios.get(`${API}/applications/job/${job._id}`, { headers: authHeader() });
      setCandidates({ jobId: job._id, jobTitle: job.title, list: r.data.applications || [] });
    } catch { setCandidates({ jobId: job._id, jobTitle: job.title, list: [] }); }
  };

  if (loading) return <div className="simple-page"><div className="spinner" /><p style={{color:'#94a3b8',marginTop:'1rem'}}>Loading…</p></div>;

  /* ── FREELANCER VIEW ── */
  if (user?.role === 'freelancer') return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">My Applications</h1>
        <p className="page-subtitle">Track your proposals and AI match scores</p>
      </div>
      {applications.length === 0
        ? <div className="empty-state"><div className="empty-state-icon">📋</div><p className="empty-state-text">No applications yet. <button className="link-btn" onClick={() => navigate('/jobs')}>Browse jobs →</button></p></div>
        : <div className="dash-list">
            {applications.map(app => {
              const ai = app.aiScore || {};
              const overall = ai.overallScore ?? null;
              return (
                <div key={app._id} className="dash-card">
                  <div className="dash-card-top">
                    <div>
                      <h3 className="dash-card-title">{app.job?.title || 'Untitled Project'}</h3>
                      <div className="dash-card-meta">
                        <span>{app.job?.category || 'Freelance'}</span>
                        <span style={{ margin: '0 0.5rem', opacity: 0.5 }}>•</span>
                        <span>Bid: ${app.bidAmount}</span>
                      </div>
                    </div>
                    <span className={`status-pill status-${app.status}`}>{app.status}</span>
                  </div>
                  
                  {app.job?.description && (
                    <div className="dash-job-info" style={{ marginBottom: '1rem' }}>
                      <p style={{ color: '#94a3b8', fontSize: '0.88rem', lineHeight: '1.5' }}>
                        {app.job.description.length > 180 ? app.job.description.slice(0, 180) + '...' : app.job.description}
                      </p>
                    </div>
                  )}

                  {overall !== null && (
                    <div className="ai-scores-box">
                      <p className="ai-scores-title">🤖 AI Candidate Score</p>
                      <ScoreBar label="Overall" score={ai.overallScore ?? 0} color={matchColor(ai.overallScore ?? 0)} />
                      <ScoreBar label="Skill Match" score={ai.skillMatchScore ?? 0} color="#7c3aed" />
                      <ScoreBar label="Rating" score={ai.ratingScore ?? 0} color="#60a5fa" />
                    </div>
                  )}
                  <div className="dash-proposal-box" style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                    <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600, marginBottom: '0.5rem' }}>Your Proposal</p>
                    <p className="dash-proposal" style={{ marginTop: 0 }}>{app.proposalText?.slice(0, 160)}…</p>
                  </div>
                </div>
              );
            })}
          </div>
      }
    </div>
  );

  /* ── EMPLOYER VIEW ── */
  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">My Jobs</h1>
        <p className="page-subtitle">Manage your postings and view AI-ranked candidates</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: candidates.jobId ? '1fr 1.4fr' : '1fr', gap: '1.5rem' }}>
        <div className="dash-list">
          {myJobs.length === 0
            ? <div className="empty-state"><div className="empty-state-icon">📝</div><p className="empty-state-text">No jobs posted yet. <button className="link-btn" onClick={() => navigate('/post-job')}>Post one →</button></p></div>
            : myJobs.map(job => (
                <div key={job._id} className={`dash-card ${candidates.jobId === job._id ? 'dash-card-active' : ''}`} onClick={() => loadCandidates(job)} style={{ cursor: 'pointer' }}>
                  <div className="dash-card-top">
                    <div>
                      <h3 className="dash-card-title">{job.title}</h3>
                      <span className="dash-card-meta">{job.category} · {job.proposalsCount || 0} proposals</span>
                    </div>
                    <span className={`status-pill status-${job.status}`}>{job.status}</span>
                  </div>
                  {job.aiScores?.complexityScore != null && (
                    <div style={{ marginTop: '0.75rem' }}>
                      <ScoreBar label="Complexity" score={job.aiScores.complexityScore} color="#f59e0b" />
                    </div>
                  )}
                </div>
              ))
          }
        </div>
        {candidates.jobId && (
          <div>
            <h2 className="page-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>🏆 Ranked Candidates — {candidates.jobTitle}</h2>
            {candidates.list.length === 0
              ? <div className="empty-state" style={{ padding: '2rem' }}><p className="empty-state-text">No applications yet.</p></div>
              : candidates.list.map((app, i) => {
                  const ai = app.aiScore || {};
                  return (
                    <div key={app._id} className="dash-card" style={{ marginBottom: '1rem' }}>
                      <div className="dash-card-top">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div className="rank-badge">#{i + 1}</div>
                          <div>
                            <h3 className="dash-card-title">{app.freelancer?.firstName} {app.freelancer?.lastName}</h3>
                            <span className="dash-card-meta">Bid: ${app.bidAmount} · Rating: {app.freelancer?.overallRating?.toFixed(1) || 'N/A'}⭐</span>
                          </div>
                        </div>
                        {ai.overallScore != null && (
                          <div className="overall-score-badge" style={{ background: matchColor(ai.overallScore) }}>
                            {ai.overallScore}%
                          </div>
                        )}
                      </div>
                      {ai.overallScore != null && (
                        <div className="ai-scores-box" style={{ marginTop: '0.75rem' }}>
                          <ScoreBar label="Skill Match" score={ai.skillMatchScore ?? 0} color="#7c3aed" />
                          <ScoreBar label="Relevance" score={ai.relevanceScore ?? 0} color="#10b981" />
                          <ScoreBar label="Rating Score" score={ai.ratingScore ?? 0} color="#60a5fa" />
                        </div>
                      )}
                    </div>
                  );
                })
            }
          </div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   POST JOB
══════════════════════════════════════════════ */
/* ══════════════════════════════════════════════
   OTHER PAGES (Now in separate components)
══════════════════════════════════════════════ */

const expColor = { 'Entry Level': '#10b981', 'Intermediate': '#f59e0b', 'Expert': '#ef4444' };

/* ══ APPLY MODAL ══ */
function ApplyModal({ job, onClose, user }) {
  const [form, setForm] = useState({ proposalText: '', bidAmount: '', estimatedDuration: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/auth'); return; }
    setSubmitting(true); setError('');
    try {
      await axios.post(`${API}/applications`, { jobId: job._id, ...form, bidAmount: +form.bidAmount }, { headers: authHeader() });
      setSuccess(true);
    } catch (err) { setError(err.response?.data?.message || 'Failed to submit.'); }
    finally { setSubmitting(false); }
  };
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <h2 className="modal-title">{success ? '✅ Application Sent!' : `Apply — ${job.title}`}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        {success ? (
          <div style={{textAlign:'center',padding:'2rem 0'}}>
            <p style={{color:'#10b981',marginBottom:'1rem'}}>Application submitted and AI-scored!</p>
            <button className="btn btn-primary" onClick={onClose}>Close</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form">
            {error && <div className="auth-error">⚠️ {error}</div>}
            <div className="form-group">
              <label className="form-label">Cover Letter</label>
              <textarea className="form-input resume-textarea" rows={5} required placeholder="Why are you the best fit?…" value={form.proposalText} onChange={e => setForm({...form, proposalText: e.target.value})} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Bid (USD)</label>
                <input className="form-input" type="number" min="1" required placeholder="500" value={form.bidAmount} onChange={e => setForm({...form, bidAmount: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Est. Duration</label>
                <input className="form-input" placeholder="e.g. 2 weeks" value={form.estimatedDuration} onChange={e => setForm({...form, estimatedDuration: e.target.value})} />
              </div>
            </div>
            <button className="btn btn-primary auth-submit" type="submit" disabled={submitting}>{submitting ? 'Submitting…' : '🚀 Submit Application'}</button>
          </form>
        )}
      </div>
    </div>
  );
}

/* ══ FIND JOBS ══ */
function FindJobs({ user }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [matchScores, setMatchScores] = useState({});
  const [matchScoresLoading, setMatchScoresLoading] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applyJob, setApplyJob] = useState(null);
  const navigate = useNavigate();
  const CATEGORIES = ['All','Web Development','Mobile Development','Data Science','AI/ML','Cloud Architecture','DevOps','UI/UX Design','Digital Marketing','Writing','Consulting','Other'];

  useEffect(() => {
    axios.get(`${API}/jobs?limit=50`)
      .then(r => { setJobs(r.data.jobs || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const fetchMatchScores = useCallback(async (jobList) => {
    console.log('fetchMatchScores called with user:', user, 'jobs:', jobList.length);
    if (!user || user.role !== 'freelancer') {
      console.log('Not fetching match scores - user not freelancer or not logged in');
      return;
    }
    setMatchScoresLoading(true);
    console.log('Starting to fetch match scores for', jobList.length, 'jobs');
    const scores = {};
    await Promise.all(jobList.map(async job => {
      try {
        console.log('Fetching match score for job:', job._id);
        const r = await axios.get(`${API}/jobs/${job._id}/match`, { headers: authHeader() });
        scores[job._id] = r.data.matchScore ?? 0;
        console.log('Got match score for job', job._id, ':', scores[job._id]);
      } catch (error) {
        console.error(`Failed to fetch match score for job ${job._id}:`, error);
        scores[job._id] = 0; // Default to 0 instead of null
      }
    }));
    console.log('Setting match scores:', scores);
    setMatchScores(scores);
    setMatchScoresLoading(false);
  }, [user]);

  useEffect(() => { if (jobs.length && user?.role === 'freelancer') fetchMatchScores(jobs); }, [jobs, user, fetchMatchScores]);

  const visible = filter === 'All' ? jobs : jobs.filter(j => j.category === filter);

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Find Jobs</h1>
        <p className="page-subtitle">Discover verified freelance opportunities on the blockchain</p>
        {user?.role === 'freelancer' && matchScoresLoading && <p style={{color:'#a78bfa',fontSize:'0.85rem',marginTop:'0.3rem'}}>🤖 AI match scores loading…</p>}
      </div>
      <div className="filter-bar">
        {CATEGORIES.map(cat => (
          <button key={cat} className={`filter-btn ${filter===cat?'filter-btn-active':''}`} onClick={() => setFilter(cat)}>{cat}</button>
        ))}
      </div>
      {loading ? (
        <div className="empty-state"><div className="empty-state-icon">⏳</div><p className="empty-state-text">Loading jobs…</p></div>
      ) : visible.length === 0 ? (
        <div className="empty-state"><div className="empty-state-icon">🔍</div><p className="empty-state-text">No jobs in this category yet.</p></div>
      ) : (
        <div className="job-grid">
          {visible.map(job => {
            const ms = matchScores[job._id];
            const complexity = job.aiScores?.complexityScore;
            return (
              <div key={job._id} className="job-card" onClick={() => setSelectedJob(job)} style={{cursor:'pointer'}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:'0.4rem',marginBottom:'0.5rem'}}>
                  <span className="job-category">{job.category}</span>
                  {user?.role === 'freelancer' && ms !== undefined && <span className="match-badge" style={{background:matchColor(ms || 0)+'22',color:matchColor(ms || 0),border:`1px solid ${matchColor(ms || 0)}55`}}>🎯 {ms || 0}% Match</span>}
                </div>
                <h2 className="job-title">{job.title}</h2>
                <p className="job-description">{job.description}</p>
                {job.requiredSkills?.length > 0 && (
                  <div className="skill-tags">{job.requiredSkills.slice(0,4).map((s,i) => <span key={i} className="skill-tag">{s.skillName}</span>)}</div>
                )}
                {complexity != null && <div style={{marginBottom:'0.6rem'}}><ScoreBar label="Complexity" score={complexity} color="#f59e0b" /></div>}
                <div className="job-footer">
                  <span className="job-budget">💰 ${job.budget?.min}–${job.budget?.max}<span className="budget-type">{job.budget?.type==='hourly'?'/hr':' fixed'}</span></span>
                  <div style={{display:'flex',gap:'0.4rem',alignItems:'center'}}>
                    {job.duration && <span className="job-badge">⏱ {job.duration}</span>}
                    {job.experienceLevel && <span className="job-badge" style={{borderColor:expColor[job.experienceLevel],color:expColor[job.experienceLevel]}}>{job.experienceLevel}</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {/* Job Detail Modal */}
      {selectedJob && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setSelectedJob(null)}>
          <div className="modal-box">
            <div className="modal-header">
              <h2 className="modal-title">{selectedJob.title}</h2>
              <button className="modal-close" onClick={() => setSelectedJob(null)}>✕</button>
            </div>
            <span className="job-category">{selectedJob.category}</span>
            <p style={{color:'#94a3b8',margin:'0.75rem 0',lineHeight:1.7}}>{selectedJob.description}</p>
            {selectedJob.requiredSkills?.length > 0 && (
              <div className="skill-tags" style={{marginBottom:'1rem'}}>{selectedJob.requiredSkills.map((s,i) => <span key={i} className="skill-tag">{s.skillName}</span>)}</div>
            )}
            <div style={{display:'flex',gap:'1rem',flexWrap:'wrap',alignItems:'center',marginBottom:'1rem'}}>
              <span className="job-budget">💰 ${selectedJob.budget?.min}–${selectedJob.budget?.max}{selectedJob.budget?.type==='hourly'?'/hr':' fixed'}</span>
              {matchScores[selectedJob._id] != null && (
                <span className="match-badge" style={{background:matchColor(matchScores[selectedJob._id])+'22',color:matchColor(matchScores[selectedJob._id]),border:`1px solid ${matchColor(matchScores[selectedJob._id])}55`,padding:'0.3rem 0.8rem',borderRadius:'20px',fontSize:'0.85rem',fontWeight:600}}>
                  🎯 {matchScores[selectedJob._id]}% AI Match
                </span>
              )}
            </div>
            {selectedJob.aiScores?.complexityScore != null && (
              <div style={{marginBottom:'1rem'}}>
                <ScoreBar label="Job Complexity" score={selectedJob.aiScores.complexityScore} color="#f59e0b" />
                <ScoreBar label="Relevance" score={selectedJob.aiScores.relevanceScore??0} color="#10b981" />
              </div>
            )}
            {user?.role==='freelancer'
              ? <button className="btn btn-primary" style={{width:'100%',padding:'0.85rem'}} onClick={() => { setSelectedJob(null); setApplyJob(selectedJob); }}>🚀 Apply Now</button>
              : <button className="btn btn-primary" style={{width:'100%',padding:'0.85rem'}} onClick={() => navigate('/auth')}>Login to Apply</button>
            }
          </div>
        </div>
      )}
      {applyJob && <ApplyModal job={applyJob} user={user} onClose={() => setApplyJob(null)} />}
    </div>
  );
}

/* ══════════════════════════════════════════════
   ROOT APP
══════════════════════════════════════════════ */
function App() {
  const { user, isAuthenticated, checkAuth, login, logout } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const handleLoginSuccess = () => {
    // Already handled by useAuthStore.login or checkAuth
    checkAuth();
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <Router>
      <NavBar isAuthenticated={isAuthenticated} user={user} onLogout={handleLogout} />
      <Routes>
        <Route path="/jobs" element={<FindJobs user={user} />} />
        <Route path="/auth" element={isAuthenticated ? <Navigate to="/jobs" /> : <Authentication onLoginSuccess={handleLoginSuccess} />} />
        <Route path="/dashboard" element={isAuthenticated ? <Dashboard user={user} /> : <Navigate to="/auth" />} />
        <Route path="/post-job"  element={isAuthenticated ? <JobForm /> : <Navigate to="/auth" />} />
        <Route path="/profile"   element={isAuthenticated ? <Profile /> : <Navigate to="/auth" />} />
        <Route path="/" element={<HomePage />} />
      </Routes>
    </Router>
  );
}

export default App;
