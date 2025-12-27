
import React, { useState, useEffect } from 'react';
import './Settings.css';
import InvoicePreview from './InvoicePreview';
import { themes } from '../../themes';

const ThemeSelector = ({ currentTheme, onThemeChange }) => {
  return (
    <div className="theme-selector">
      {Object.entries(themes).map(([key, theme]) => (
        <div 
          key={key} 
          className={`theme-option ${currentTheme === key ? 'selected' : ''}`}
          onClick={() => onThemeChange(key)}
        >
          <div className="theme-preview">
            <div className="theme-preview-primary" style={{ backgroundColor: theme['--primary-color'] }}></div>
            <div className="theme-preview-secondary" style={{ backgroundColor: theme['--background-color'] }}></div>
          </div>
          <p>{key.charAt(0).toUpperCase() + key.slice(1)}</p>
        </div>
      ))}
    </div>
  );
};

const Settings = ({ appSettings, onSettingsChange, onThemeChange, showToast }) => {
  const [settings, setSettings] = useState(appSettings);
  const [logoPreview, setLogoPreview] = useState(appSettings.logo);

  useEffect(() => {
    setSettings(appSettings);
    setLogoPreview(appSettings.logo);
  }, [appSettings]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleThemeChange = (theme) => {
    setSettings(prev => ({ ...prev, theme }));
    onThemeChange(theme);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        showToast('Error: Logo size cannot exceed 2MB.', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
        setSettings(prev => ({ ...prev, logo: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const validateSettings = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(settings.notificationEmail)) {
      showToast('Error: Please enter a valid email address.', 'error');
      return false;
    }
    if (settings.currencySymbol.length > 3 || settings.currencySymbol.length === 0) {
      showToast('Error: Currency symbol should be 1-3 characters long.', 'error');
      return false;
    }
    const tax = parseFloat(settings.taxRate);
    if (isNaN(tax) || tax < 0 || tax > 100) {
        showToast('Error: Tax rate must be a number between 0 and 100.', 'error');
        return false;
    }
    return true;
  };

  const handleSave = () => {
    if (validateSettings()) {
      onSettingsChange(settings, true);
    }
  };

  const handleDiscard = () => {
    onThemeChange(appSettings.theme); // Revert to original theme
    setSettings(appSettings); // Revert settings
  };

  return (
    <div className="settings-page">
      <h1>Settings</h1>
      <div className="settings-container">
        {/* Left Column */}
        <div className="settings-form">
          {/* Appearance Card */}
          <div className="card">
            <h2>Appearance</h2>
            <div className="form-group">
              <label>Theme</label>
              <ThemeSelector currentTheme={settings.theme} onThemeChange={handleThemeChange} />
            </div>
            <div className="form-group">
              <label htmlFor="logo-upload">Application Logo</label>
              <input type="file" id="logo-upload" accept="image/png, image/jpeg" onChange={handleLogoUpload} />
              {logoPreview && <img src={logoPreview} alt="Logo Preview" className="logo-preview" />}
            </div>
          </div>

          {/* General Settings Card */}
          <div className="card">
            <h2>General</h2>
            <div className="form-group">
              <label htmlFor="currencySymbol">Currency Symbol</label>
              <input type="text" id="currencySymbol" name="currencySymbol" value={settings.currencySymbol} onChange={handleInputChange} />
            </div>
            <div className="form-group">
              <label htmlFor="taxRate">Tax Rate (%)</label>
              <input type="number" id="taxRate" name="taxRate" value={settings.taxRate} onChange={handleInputChange} />
            </div>
          </div>

          {/* Notification Card */}
          <div className="card">
            <h2>Notifications</h2>
            <div className="form-group">
              <label htmlFor="notificationEmail">Notification Email</label>
              <input type="email" id="notificationEmail" name="notificationEmail" value={settings.notificationEmail} onChange={handleInputChange} />
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="settings-preview">
          <div className="card">
            <h2>Invoice Customization</h2>
            <div className="form-group">
              <label htmlFor="invoiceHeader">Invoice Header</label>
              <textarea id="invoiceHeader" name="invoiceHeader" value={settings.invoiceHeader} onChange={handleInputChange}></textarea>
            </div>
            <div className="form-group">
              <label htmlFor="invoiceFooter">Invoice Footer</label>
              <textarea id="invoiceFooter" name="invoiceFooter" value={settings.invoiceFooter} onChange={handleInputChange}></textarea>
            </div>
            <div className="form-group">
                <label>80mm Invoice Preview</label>
                <InvoicePreview settings={settings} />
            </div>
          </div>
        </div>
      </div>
      <div className="settings-actions">
        <button className="action-button secondary" onClick={handleDiscard}>Discard</button>
        <button className="action-button primary" onClick={handleSave}>Save Changes</button>
      </div>
    </div>
  );
};

export default Settings;
