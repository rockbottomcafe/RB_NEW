
import React, { useState, useEffect } from 'react';
import './Settings.css';
import InvoicePreview from './InvoicePreview';

const Settings = ({ appSettings, onSettingsChange }) => {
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

  const handleThemeChange = (e) => {
    const { value } = e.target;
    setSettings(prev => ({ ...prev, theme: value }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        alert('Error: Logo size cannot exceed 2MB.');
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
    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(settings.notificationEmail)) {
      alert('Error: Please enter a valid email address.');
      return false;
    }

    // Validate currency
    if (settings.currencySymbol.length > 3 || settings.currencySymbol.length === 0) {
      alert('Error: Currency symbol should be 1-3 characters long.');
      return false;
    }
    
    // Validate Tax Rate
    const tax = parseFloat(settings.taxRate);
    if (isNaN(tax) || tax < 0 || tax > 100) {
        alert('Error: Tax rate must be a number between 0 and 100.');
        return false;
    }

    return true;
  };

  const handleSave = () => {
    if (validateSettings()) {
      onSettingsChange(settings);
      alert('Settings saved successfully!');
    }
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
              <div className="radio-group">
                <label><input type="radio" value="light" checked={settings.theme === 'light'} onChange={handleThemeChange} /> Light</label>
                <label><input type="radio" value="dark" checked={settings.theme === 'dark'} onChange={handleThemeChange} /> Dark</label>
              </div>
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
        <button className="action-button primary" onClick={handleSave}>Save Changes</button>
      </div>
    </div>
  );
};

export default Settings;
