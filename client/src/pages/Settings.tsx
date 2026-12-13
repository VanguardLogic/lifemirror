import React, { useEffect, useState } from 'react';
import { Download, LogOut, Moon, RotateCcw, Settings as SettingsIcon, Sun, User } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { exportPreviewData, resetPreviewData } from '../services/previewStore';

const THEME_KEY = 'lifemirror_theme';

const Settings: React.FC = () => {
  const { user, logout, isPreview } = useAuth();
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [notice, setNotice] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const handleResetDemo = () => {
    resetPreviewData();
    setNotice('Preview data restored to defaults');
    setTimeout(() => setNotice(''), 3000);
  };

  const handleExport = () => {
    const payload = exportPreviewData();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'lifemirror-export.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page-grid">
      <div className="card span-2">
        <div className="card-header">
          <div className="vault-title-group">
            <User size={17} strokeWidth={1.75} className="text-accent" />
            <h3>Profile</h3>
          </div>
          {isPreview && <span className="status-badge paid">Preview session</span>}
        </div>

        <div className="settings-profile-row">
          <div className="settings-avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div>
          <div>
            <h4 className="settings-name">{user?.name}</h4>
            <p className="settings-email">{user?.email}</p>
          </div>
        </div>

        <div className="modal-form-group">
          <label htmlFor="settings-name">Display name</label>
          <input id="settings-name" type="text" value={user?.name || ''} disabled />
        </div>

        <div className="modal-form-group">
          <label htmlFor="settings-email">Email</label>
          <input id="settings-email" type="email" value={user?.email || ''} disabled />
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="vault-title-group">
            <SettingsIcon size={17} strokeWidth={1.75} className="text-accent" />
            <h3>Appearance</h3>
          </div>
        </div>
        <span className="setting-label">Color theme</span>
        <div className="segmented-control" role="radiogroup" aria-label="Color theme">
          <button
            type="button"
            role="radio"
            aria-checked={theme === 'light'}
            className={`segment-btn ${theme === 'light' ? 'active' : ''}`}
            onClick={() => setTheme('light')}
          >
            <Sun size={15} strokeWidth={1.75} />
            <span>Light mineral</span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={theme === 'dark'}
            className={`segment-btn ${theme === 'dark' ? 'active' : ''}`}
            onClick={() => setTheme('dark')}
          >
            <Moon size={15} strokeWidth={1.75} />
            <span>Graphite dark</span>
          </button>
        </div>
        <p className="setting-hint">Stored locally in your browser.</p>
      </div>

      <div className="card span-all">
        <div className="card-header">
          <h3>Workspace controls</h3>
          {notice && <span className="status-badge paid">{notice}</span>}
        </div>

        <div className="settings-actions-grid">
          {isPreview && (
            <>
              <div className="settings-action-box">
                <div>
                  <h4>Export workspace JSON</h4>
                  <p>Download all tasks, bills, habits, fitness logs, and mood notes from browser storage.</p>
                </div>
                <button type="button" className="btn-secondary btn-sm" onClick={handleExport}>
                  <Download size={15} strokeWidth={1.75} />
                  <span>Export JSON</span>
                </button>
              </div>

              <div className="settings-action-box">
                <div>
                  <h4>Reset preview data</h4>
                  <p>Restore the initial sample dataset in local browser storage.</p>
                </div>
                <button type="button" className="btn-secondary btn-sm" onClick={handleResetDemo}>
                  <RotateCcw size={15} strokeWidth={1.75} />
                  <span>Reset data</span>
                </button>
              </div>
            </>
          )}

          <div className="settings-action-box">
            <div>
              <h4>Sign out</h4>
              <p>Return to the sign-in screen for this browser session.</p>
            </div>
            <button type="button" className="btn-danger btn-sm" onClick={logout}>
              <LogOut size={15} strokeWidth={1.75} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
