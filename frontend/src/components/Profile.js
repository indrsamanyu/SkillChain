import React, { useState, useEffect } from 'react';
import { authAPI, usersAPI, mlAPI } from '../services/api';
import useAuthStore from '../store/authStore';
import { toast } from 'react-toastify';

const Profile = () => {
  const { user, updateUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);

  // Profile form state
  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    bio: user?.bio || '',
    hourlyRate: user?.hourlyRate || '',
    location: {
      country: user?.location?.country || '',
      city: user?.location?.city || '',
    },
  });

  // Skills state
  const [skills, setSkills] = useState(user?.skills || []);
  const [newSkill, setNewSkill] = useState({
    name: '',
    proficiency: 'intermediate',
    yearsOfExperience: 0,
  });

  // Resume parsing state
  const [resumeText, setResumeText] = useState('');
  const [parsing, setParsing] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        bio: user.bio || '',
        hourlyRate: user.hourlyRate || '',
        location: {
          country: user.location?.country || '',
          city: user.location?.city || '',
        },
      });
      setSkills(user.skills || []);
    }
  }, [user]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await authAPI.updateProfile(profileData);
      updateUser(response.data.user);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();

    if (!newSkill.name.trim()) {
      toast.error('Skill name is required');
      return;
    }

    setLoading(true);
    try {
      const response = await usersAPI.addSkill(newSkill);
      const updatedUser = response.data.user;
      
      updateUser(updatedUser);
      setSkills(updatedUser.skills || []);
      setNewSkill({ name: '', proficiency: 'intermediate', yearsOfExperience: 0 });
      toast.success('Skill added successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add skill');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSkill = async (skillId) => {
    if (!window.confirm('Are you sure you want to delete this skill?')) return;

    try {
      const response = await usersAPI.deleteSkill(skillId);
      const updatedUser = response.data.user;
      
      updateUser(updatedUser);
      setSkills(updatedUser.skills || []);
      toast.success('Skill deleted successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete skill');
    }
  };

  const handleParseResume = async () => {
    if (!resumeText.trim()) {
      toast.error('Please enter resume text');
      return;
    }

    setParsing(true);
    try {
      const response = await mlAPI.parseResume({ resumeText });
      toast.success('Resume parsed successfully!');

      // Add extracted skills
      if (response.data.extractedSkills) {
        const extractedSkills = response.data.extractedSkills.map(skillName => ({
          name: skillName,
          proficiency: 'intermediate',
          yearsOfExperience: 0,
        }));

        // Add skills one by one
        for (const skill of extractedSkills) {
          try {
            await usersAPI.addSkill(skill);
          } catch (error) {
            console.error('Failed to add extracted skill:', error);
          }
        }

        // Refresh user data
        const userResponse = await usersAPI.getById(user._id);
        updateUser(userResponse.data.user);
        setSkills(userResponse.data.user.skills || []);
      }

      setResumeText('');
    } catch (error) {
      toast.error('Failed to parse resume');
    } finally {
      setParsing(false);
    }
  };

  const proficiencyLevels = ['beginner', 'intermediate', 'advanced', 'expert'];

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Manage your profile and skills</p>
      </div>

      {/* Tab Navigation */}
      <div className="profile-tabs">
        <button
          className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          Profile Info
        </button>
        <button
          className={`tab-btn ${activeTab === 'skills' ? 'active' : ''}`}
          onClick={() => setActiveTab('skills')}
        >
          Skills
        </button>
        {user?.role === 'freelancer' && (
          <button
            className={`tab-btn ${activeTab === 'resume' ? 'active' : ''}`}
            onClick={() => setActiveTab('resume')}
          >
            Resume Parser
          </button>
        )}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="profile-form-container">
          <form onSubmit={handleProfileUpdate} className="profile-form">
            <div className="form-section">
              <h2>Basic Information</h2>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">First Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={profileData.firstName}
                    onChange={(e) => setProfileData({
                      ...profileData,
                      firstName: e.target.value
                    })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Last Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={profileData.lastName}
                    onChange={(e) => setProfileData({
                      ...profileData,
                      lastName: e.target.value
                    })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-input"
                  value={profileData.email}
                  onChange={(e) => setProfileData({
                    ...profileData,
                    email: e.target.value
                  })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Bio</label>
                <textarea
                  className="form-input"
                  placeholder="Tell others about yourself..."
                  value={profileData.bio}
                  onChange={(e) => setProfileData({
                    ...profileData,
                    bio: e.target.value
                  })}
                  rows={4}
                />
              </div>
            </div>

            {user?.role === 'freelancer' && (
              <div className="form-section">
                <h2>Freelancer Details</h2>

                <div className="form-group">
                  <label className="form-label">Hourly Rate (USD)</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="50"
                    value={profileData.hourlyRate}
                    onChange={(e) => setProfileData({
                      ...profileData,
                      hourlyRate: e.target.value
                    })}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Country</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="United States"
                      value={profileData.location.country}
                      onChange={(e) => setProfileData({
                        ...profileData,
                        location: { ...profileData.location, country: e.target.value }
                      })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="New York"
                      value={profileData.location.city}
                      onChange={(e) => setProfileData({
                        ...profileData,
                        location: { ...profileData.location, city: e.target.value }
                      })}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Updating...' : 'Update Profile'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Skills Tab */}
      {activeTab === 'skills' && (
        <div className="skills-management">
          <div className="skills-section">
            <h2>Your Skills</h2>

            {skills.length === 0 ? (
              <p className="no-skills">You haven't added any skills yet.</p>
            ) : (
              <div className="skills-list">
                {skills.map((skill) => (
                  <div key={skill._id} className="skill-item">
                    <div className="skill-info">
                      <span className="skill-name">{skill.name}</span>
                      <span className={`skill-level ${skill.proficiency}`}>
                        {skill.proficiency}
                      </span>
                      {skill.yearsOfExperience > 0 && (
                        <span className="skill-experience">
                          {skill.yearsOfExperience} years
                        </span>
                      )}
                    </div>
                    <button
                      className="btn btn-danger btn-small"
                      onClick={() => handleDeleteSkill(skill._id)}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="add-skill-section">
            <h2>Add New Skill</h2>
            <form onSubmit={handleAddSkill} className="add-skill-form">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Skill Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g., React, Python"
                    value={newSkill.name}
                    onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Proficiency</label>
                  <select
                    className="form-input"
                    value={newSkill.proficiency}
                    onChange={(e) => setNewSkill({ ...newSkill, proficiency: e.target.value })}
                  >
                    {proficiencyLevels.map(level => (
                      <option key={level} value={level}>
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Years of Experience</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="0"
                    value={newSkill.yearsOfExperience}
                    onChange={(e) => setNewSkill({
                      ...newSkill,
                      yearsOfExperience: parseInt(e.target.value) || 0
                    })}
                    min="0"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Adding...' : 'Add Skill'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Resume Parser Tab */}
      {activeTab === 'resume' && user?.role === 'freelancer' && (
        <div className="resume-parser">
          <h2>Resume Parser</h2>
          <p>Use AI to extract skills from your resume text</p>

          <div className="resume-parser-form">
            <div className="form-group">
              <label className="form-label">Paste Resume Text</label>
              <textarea
                className="form-input"
                placeholder="Paste your resume content here..."
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                rows={10}
              />
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={handleParseResume}
              disabled={parsing || !resumeText.trim()}
            >
              {parsing ? 'Parsing...' : 'Parse Resume & Add Skills'}
            </button>
          </div>

          <div className="parser-info">
            <h3>How it works:</h3>
            <ul>
              <li>AI analyzes your resume text</li>
              <li>Extracts relevant skills and technologies</li>
              <li>Automatically adds them to your profile</li>
              <li>You can edit or remove skills later</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;