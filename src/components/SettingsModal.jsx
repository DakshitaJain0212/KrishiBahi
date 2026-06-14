import React, { useState, useEffect } from 'react';
import { getTranslation } from '../translations';
import { X, Save, Trash2, HelpCircle } from 'lucide-react';

export default function SettingsModal({
  isOpen,
  onClose,
  lang,
  settings,
  onSaveSettings,
  isSaving
}) {
  const [tulaiRate, setTulaiRate] = useState(8.5);
  const [presetAdatiyas, setPresetAdatiyas] = useState('');
  const [presetKisans, setPresetKisans] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (settings) {
      setTulaiRate(settings.tulaiRate || 8.5);
      setPresetAdatiyas(settings.presetAdatiyas?.join(', ') || '');
      setPresetKisans(settings.presetKisans?.join(', ') || '');
    }
  }, [settings, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsedTulai = parseFloat(tulaiRate);
    if (isNaN(parsedTulai) || parsedTulai < 0) {
      setError(getTranslation(lang, 'mustBePositive'));
      return;
    }

    const adatiyasArray = presetAdatiyas
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const kisansArray = presetKisans
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    onSaveSettings({
      tulaiRate: parsedTulai,
      presetAdatiyas: adatiyasArray,
      presetKisans: kisansArray
    });
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-container settings-modal-container slide-up">
        {/* Modal Header */}
        <div className="modal-header">
          <h3>{getTranslation(lang, 'settings')}</h3>
          <button onClick={onClose} className="close-btn" title={getTranslation(lang, 'close')}>
            <X size={20} />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-body">
            
            {error && <div className="error-alert">{error}</div>}

            {/* Tulai Rate Input */}
            <div className="form-group">
              <label htmlFor="modal-tulai-rate" className="form-label">
                {getTranslation(lang, 'tulaiRateLabel')}
              </label>
              <input
                id="modal-tulai-rate"
                type="number"
                step="0.01"
                min="0"
                value={tulaiRate}
                onChange={(e) => {
                  setTulaiRate(e.target.value);
                  setError('');
                }}
                className="form-input"
                required
              />
              <span className="input-helper">
                {lang === 'hi'
                  ? 'प्रत्येक बोरी पर काटी जाने वाली तुलाई राशि (उदा: ₹8.50)'
                  : 'Deduction amount charged per bag for weighting/loading (e.g. ₹8.50)'}
              </span>
            </div>

            {/* Preset Adatiyas Input */}
            <div className="form-group">
              <label htmlFor="modal-preset-adatiyas" className="form-label">
                {getTranslation(lang, 'presetAdatiyas')}
              </label>
              <textarea
                id="modal-preset-adatiyas"
                value={presetAdatiyas}
                onChange={(e) => setPresetAdatiyas(e.target.value)}
                className="form-textarea"
                rows={3}
                placeholder="Ram & Sons, Balaji Enterprises..."
              />
              <span className="input-helper">
                {lang === 'hi'
                  ? 'अल्पविराम (comma) लगाकर आढ़तियों के नाम लिखें। ये खरीद प्रविष्टि फ़ॉर्म में दिखाई देंगे।'
                  : 'Enter agent names separated by commas. These will appear as autocomplete options.'}
              </span>
            </div>

            {/* Preset Kisans Input */}
            <div className="form-group">
              <label htmlFor="modal-preset-kisans" className="form-label">
                {getTranslation(lang, 'presetKisans')}
              </label>
              <textarea
                id="modal-preset-kisans"
                value={presetKisans}
                onChange={(e) => setPresetKisans(e.target.value)}
                className="form-textarea"
                rows={3}
                placeholder="Ramesh Kumar, Sohan Lal..."
              />
              <span className="input-helper">
                {lang === 'hi'
                  ? 'अल्पविराम (comma) लगाकर किसानों के नाम लिखें। ये खरीद प्रविष्टि फ़ॉर्म में दिखाई देंगे।'
                  : 'Enter farmer names separated by commas. These will appear as autocomplete options.'}
              </span>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="modal-footer">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              disabled={isSaving}
            >
              {getTranslation(lang, 'cancel')}
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-icon"
              disabled={isSaving}
            >
              <Save size={18} />
              <span>{isSaving ? getTranslation(lang, 'submitting') : getTranslation(lang, 'save')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
