import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobsAPI } from '../services/api';
import { toast } from 'react-toastify';

const JobForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    requiredSkills: [{ skillName: '', proficiencyLevel: 'intermediate' }],
    budget: { min: '', max: '', currency: 'USD', type: 'fixed' },
    duration: '',
    experienceLevel: 'Intermediate',
  });

  const categories = [
    'Web Development', 'Mobile Development', 'Data Science', 'AI/ML',
    'Cloud Architecture', 'DevOps', 'UI/UX Design', 'Digital Marketing',
    'Writing', 'Consulting', 'Other'
  ];

  const proficiencyLevels = ['beginner', 'intermediate', 'advanced', 'expert'];

  const handleSkillChange = (index, field, value) => {
    const newSkills = [...formData.requiredSkills];
    newSkills[index][field] = value;
    setFormData({ ...formData, requiredSkills: newSkills });
  };

  const addSkill = () => {
    setFormData({
      ...formData,
      requiredSkills: [...formData.requiredSkills, { skillName: '', proficiencyLevel: 'intermediate' }]
    });
  };

  const removeSkill = (index) => {
    const newSkills = formData.requiredSkills.filter((_, i) => i !== index);
    setFormData({ ...formData, requiredSkills: newSkills });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate required fields
      if (!formData.title || !formData.description || !formData.category) {
        toast.error('Please fill in all required fields');
        return;
      }

      if (!formData.budget.min || !formData.budget.max) {
        toast.error('Please provide budget range');
        return;
      }

      // Filter out empty skills
      const validSkills = formData.requiredSkills.filter(skill => skill.skillName.trim());

      const jobData = {
        ...formData,
        budget: {
          ...formData.budget,
          min: parseFloat(formData.budget.min),
          max: parseFloat(formData.budget.max),
        },
        requiredSkills: validSkills,
      };

      await jobsAPI.create(jobData);
      toast.success('Job posted successfully!');
      navigate('/dashboard');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to post job';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="job-form-page">
      {/* Header */}
      <div className="job-form-header">
        <div className="header-content">
          <h1 className="form-page-title">Post a New Job</h1>
          <p className="form-page-subtitle">Create an opportunity for talented freelancers</p>
        </div>
      </div>

      {/* Main Form Container */}
      <div className="job-form-wrapper">
        <form onSubmit={handleSubmit} className="job-form-grid">
          
          {/* Section 1: Basic Information */}
          <div className="form-container-section glass-liquid">
            <div className="section-header">
              <h2 className="section-title">📝 Job Details</h2>
              <p className="section-subtitle">Essential information about your project</p>
            </div>

            <div className="form-group">
              <label className="form-label">Job Title *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., Senior React Developer"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className="form-input"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
              >
                <option value="">Select a category</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea
                className="form-input"
                placeholder="Describe your project, requirements, and expectations..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                rows={5}
              />
            </div>
          </div>

          {/* Section 2: Required Skills */}
          <div className="form-container-section glass-liquid">
            <div className="section-header">
              <h2 className="section-title">🎯 Required Skills</h2>
              <p className="section-subtitle">What expertise do you need?</p>
            </div>

            <div className="skills-container">
              {formData.requiredSkills.map((skill, index) => (
                <div key={index} className="skill-input-row">
                  <div className="form-group" style={{ flex: 2 }}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Skill (React, Python, etc.)"
                      value={skill.skillName}
                      onChange={(e) => handleSkillChange(index, 'skillName', e.target.value)}
                    />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <select
                      className="form-input"
                      value={skill.proficiencyLevel}
                      onChange={(e) => handleSkillChange(index, 'proficiencyLevel', e.target.value)}
                    >
                      {proficiencyLevels.map(level => (
                        <option key={level} value={level}>
                          {level.charAt(0).toUpperCase() + level.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                  {formData.requiredSkills.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-danger btn-small"
                      onClick={() => removeSkill(index)}
                      title="Remove skill"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button type="button" className="btn btn-secondary btn-add-skill" onClick={addSkill}>
              + Add Another Skill
            </button>
          </div>

          {/* Section 3: Budget Configuration */}
          <div className="form-container-section glass-liquid">
            <div className="section-header">
              <h2 className="section-title">💰 Budget Settings</h2>
              <p className="section-subtitle">Define your project budget</p>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Budget Type</label>
                <select
                  className="form-input"
                  value={formData.budget.type}
                  onChange={(e) => setFormData({
                    ...formData,
                    budget: { ...formData.budget, type: e.target.value }
                  })}
                >
                  <option value="fixed">Fixed Price</option>
                  <option value="hourly">Hourly Rate</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Currency</label>
                <select
                  className="form-input"
                  value={formData.budget.currency}
                  onChange={(e) => setFormData({
                    ...formData,
                    budget: { ...formData.budget, currency: e.target.value }
                  })}
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Minimum Budget *</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="1000"
                  value={formData.budget.min}
                  onChange={(e) => setFormData({
                    ...formData,
                    budget: { ...formData.budget, min: e.target.value }
                  })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Maximum Budget *</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="5000"
                  value={formData.budget.max}
                  onChange={(e) => setFormData({
                    ...formData,
                    budget: { ...formData.budget, max: e.target.value }
                  })}
                  required
                />
              </div>
            </div>
          </div>

          {/* Section 4: Timeline & Level */}
          <div className="form-container-section glass-liquid">
            <div className="section-header">
              <h2 className="section-title">⏱️ Timeline & Level</h2>
              <p className="section-subtitle">Project duration and required experience</p>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Duration</label>
                <select
                  className="form-input"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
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
              <div className="form-group">
                <label className="form-label">Experience Level</label>
                <select
                  className="form-input"
                  value={formData.experienceLevel}
                  onChange={(e) => setFormData({ ...formData, experienceLevel: e.target.value })}
                >
                  <option value="Entry Level">Entry Level</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Expert">Expert</option>
                </select>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions-container">
            <button
              type="button"
              className="btn btn-ghost btn-large"
              onClick={() => navigate('/dashboard')}
            >
              ← Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-large"
              disabled={loading}
            >
              {loading ? '⏳ Posting...' : '🚀 Post Job'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JobForm;