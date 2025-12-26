import React from 'react';
import './Settings.css';

const Settings = ({ theme, onThemeChange }) => {
  return (
    <div className="settings">
      <h2>Settings</h2>
      <div className="settings-form">
        <div className="setting-item">
          <label htmlFor="theme">Theme</label>
          <select
            id="theme"
            name="theme"
            value={theme}
            onChange={(e) => onThemeChange(e.target.value)}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default Settings;