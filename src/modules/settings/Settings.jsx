
import React, { useState, useEffect, useRef } from 'react';
import './Settings.css';
import PrintableInvoice from '../../components/invoice/PrintableInvoice';
import { toast } from 'react-toastify';

const themes = [
    { name: 'Light', id: 'light', colors: ['#FFFFFF', '#F0F0F0', '#007BFF'] },
    { name: 'Dark', id: 'dark', colors: ['#222222', '#333333', '#007BFF'] },
    { name: 'Ocean Blue', id: 'ocean-blue', colors: ['#E0F7FA', '#B2EBF2', '#00ACC1'] },
    { name: 'Sunset', id: 'sunset', colors: ['#FFECB3', '#FFC107', '#F57C00'] },
    { name: 'Forest', id: 'forest', colors: ['#E8F5E9', '#A5D6A7', '#388E3C'] },
];

const ThemeSelector = ({ currentTheme, onThemeChange }) => (
    <div className="theme-selector">
        {themes.map(theme => (
            <div 
                key={theme.id}
                className={`theme-option ${currentTheme === theme.id ? 'active' : ''}`}
                onClick={() => onThemeChange(theme.id)}
            >
                <div className="theme-palette">
                    {theme.colors.map((color, i) => (
                        <div key={i} className="theme-color-swatch" style={{ backgroundColor: color }}></div>
                    ))}
                </div>
                <span className="theme-name">{theme.name}</span>
            </div>
        ))}
    </div>
);

const Settings = ({ appSettings, onSettingsChange, onThemeChange }) => {
    const [settings, setSettings] = useState(appSettings);
    const [logoPreview, setLogoPreview] = useState(appSettings.logo);
    const invoiceRef = useRef();

    useEffect(() => {
        setSettings(appSettings);
        setLogoPreview(appSettings.logo);
    }, [appSettings]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setSettings(prev => ({ ...prev, [name]: value }));
    };

    const handleThemeChange = (themeId) => {
        setSettings(prev => ({ ...prev, theme: themeId }));
        onThemeChange(themeId);
    };

    const handleLogoUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoPreview(reader.result);
                setSettings(prev => ({ ...prev, logo: reader.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveChanges = () => {
        onSettingsChange(settings, true);
        toast.success('Settings saved successfully!');
    };

    const handleCancelChanges = () => {
        onSettingsChange(appSettings, false); // Revert to original settings
        onThemeChange(appSettings.theme); // Revert theme preview
        toast.info('Changes discarded');
    };

    const fileInputRef = useRef(null);

    const mockOrder = {
        id: '12345',
        table: 'T1',
        date: new Date().toISOString(),
        items: [
            { name: 'Espresso', quantity: 2, price: 5.00 },
            { name: 'Chicken Sandwich', quantity: 1, price: 7.50 },
            { name: 'Veggie Wrap', quantity: 1, price: 6.50 },
        ],
        discount: 2.00,
    };

    return (
        <div className="settings-container">
            <h2 className="settings-header">Settings</h2>
            <div className="settings-content">
                <div className="settings-form">
                    {/* Theme Settings */}
                    <div className="settings-card">
                        <h3 className="card-header">Theme</h3>
                        <ThemeSelector currentTheme={settings.theme} onThemeChange={handleThemeChange} />
                    </div>

                    {/* Logo Upload */}
                    <div className="settings-card">
                        <h3 className="card-header">Branding</h3>
                        <div className="logo-upload-section">
                            <div className="logo-preview-container">
                                {logoPreview ? 
                                    <img src={logoPreview} alt="Logo Preview" className="logo-preview" /> :
                                    <div className="logo-placeholder">No Logo</div>
                                }
                            </div>
                            <div className="logo-upload-actions">
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    onChange={handleLogoUpload} 
                                    ref={fileInputRef} 
                                    style={{ display: 'none' }} 
                                />
                                <button className="btn-secondary" onClick={() => fileInputRef.current.click()}>
                                    Upload Logo
                                </button>
                                <p className="upload-description">Upload a logo for your invoices and branding.</p>
                            </div>
                        </div>
                    </div>

                    {/* Other Settings */}
                    <div className="settings-card">
                        <h3 className="card-header">General</h3>
                        <div className="form-group">
                            <label>Currency Symbol</label>
                            <input 
                                type="text" 
                                name="currencySymbol" 
                                value={settings.currencySymbol} 
                                onChange={handleInputChange} 
                            />
                        </div>
                    </div>
                </div>

                {/* Invoice Preview */}
                <div className="invoice-preview-section">
                    <h3 className="preview-header">Live Invoice Preview</h3>
                    <div className="invoice-preview-wrapper">
                        <PrintableInvoice ref={invoiceRef} order={mockOrder} settings={settings} />
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="settings-actions">
                <button className="btn-primary" onClick={handleSaveChanges}>Save Changes</button>
                <button className="btn-tertiary" onClick={handleCancelChanges}>Cancel</button>
            </div>
        </div>
    );
};

export default Settings;
