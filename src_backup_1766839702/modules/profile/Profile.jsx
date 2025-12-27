
import React, { useState } from 'react';
import './Profile.css';

const Profile = () => {
  const [profile, setProfile] = useState({
    name: 'Admin',
    email: 'admin@caferockbottom.com',
    avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026704d',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    // In a real app, you'd save this to a backend
    alert('Profile saved!');
  };

  return (
    <div className="profile-page">
      <h1>Your Profile</h1>
      <div className="profile-container">
        <div className="profile-header">
          <img src={profile.avatar} alt="Avatar" className="profile-avatar" />
          <h2>{profile.name}</h2>
        </div>
        <div className="profile-details">
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={profile.name}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={profile.email}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">New Password</label>
            <input type="password" id="password" name="password" placeholder="Enter new password" />
          </div>
          <div className="profile-actions">
            <button className="action-button primary" onClick={handleSave}>Save Changes</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
