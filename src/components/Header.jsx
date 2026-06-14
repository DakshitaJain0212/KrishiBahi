import React from 'react';
import { getTranslation } from '../translations';
import { Settings, RefreshCw, Languages, HelpCircle } from 'lucide-react';

export default function Header({ lang, setLang, onOpenSettings, onResetDb, isResetting }) {
  return (
    <header className="main-header">
      <div className="header-container">
        {/* Brand Logo & Name */}
        <div className="brand">
          <div className="logo-icon">
            🌾
          </div>
          <div className="brand-text">
            <h1>{getTranslation(lang, 'title')}</h1>
            <p>{getTranslation(lang, 'subtitle')}</p>
          </div>
        </div>

        {/* Global Controls */}
        <div className="header-controls">
          {/* Language Switcher */}
          <div className="lang-switcher">
            <button
              onClick={() => setLang('en')}
              className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
              title="Switch to English"
            >
              EN
            </button>
            <button
              onClick={() => setLang('hi')}
              className={`lang-btn ${lang === 'hi' ? 'active' : ''}`}
              title="हिन्दी में बदलें"
            >
              हिन्दी
            </button>
          </div>

          {/* Reset Demo Data Button */}
          <button
            onClick={onResetDb}
            disabled={isResetting}
            className="btn-icon secondary-btn"
            title={getTranslation(lang, 'resetData')}
          >
            <RefreshCw className={`icon ${isResetting ? 'spin' : ''}`} size={18} />
            <span className="btn-text">{getTranslation(lang, 'resetData')}</span>
          </button>

          {/* Settings Button */}
          <button
            onClick={onOpenSettings}
            className="btn-icon primary-btn"
            title={getTranslation(lang, 'settings')}
          >
            <Settings className="icon" size={18} />
            <span className="btn-text">{getTranslation(lang, 'settings')}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
