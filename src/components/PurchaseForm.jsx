import React, { useState, useEffect, useMemo } from 'react';
import { getTranslation } from '../translations';
import { calculatePurchaseFields } from '../calculations';
import { PlusCircle, Edit3, X, HelpCircle, Check } from 'lucide-react';
import Translated from './Translated';

export default function PurchaseForm({
  lang,
  settings,
  editingRecord,
  onSave,
  onCancel,
  isSaving,
  existingRecords = []
}) {
  const defaultMuddat = 2;
  const tulaiRate = settings?.tulaiRate || 8.5;

  // Form states
  const [parchiNo, setParchiNo] = useState('');
  const [date, setDate] = useState(() => new Date().toLocaleDateString('en-CA'));
  const [adatiya, setAdatiya] = useState('');
  const [kisan, setKisan] = useState('');
  const [commodity, setCommodity] = useState('Wheat');
  const [bags, setBags] = useState('');
  const [paseri, setPaseri] = useState('');
  const [rate, setRate] = useState('');
  const [muddatPercent, setMuddatPercent] = useState(defaultMuddat);

  // Focus and autocomplete helper states
  const [showAdatiyaPresets, setShowAdatiyaPresets] = useState(false);
  const [showKisanPresets, setShowKisanPresets] = useState(false);

  // Errors
  const [errors, setErrors] = useState({});

  // Reset/populate form when editing changes
  useEffect(() => {
    if (editingRecord) {
      setParchiNo(editingRecord.parchi_no || '');
      setDate(editingRecord.date || '');
      setAdatiya(editingRecord.adatiya || '');
      setKisan(editingRecord.kisan || '');
      setCommodity(editingRecord.commodity || 'Wheat');
      setBags(editingRecord.bags || '');
      setPaseri(editingRecord.paseri || '');
      setRate(editingRecord.rate || '');
      setMuddatPercent(editingRecord.muddat_percent || defaultMuddat);
      setErrors({});
    } else {
      // Clear form
      setParchiNo('');
      setDate(new Date().toLocaleDateString('en-CA'));
      setAdatiya('');
      setKisan('');
      setCommodity('Wheat');
      setBags('');
      setPaseri('');
      setRate('');
      setMuddatPercent(defaultMuddat);
      setErrors({});
    }
  }, [editingRecord]);

  // Live Calculations Memo
  const calcs = useMemo(() => {
    return calculatePurchaseFields({
      bags: parseInt(bags) || 0,
      paseri: parseFloat(paseri) || 0,
      rate: parseFloat(rate) || 0,
      muddatPercent: parseFloat(muddatPercent) === 0 ? 0 : parseFloat(muddatPercent) || defaultMuddat,
      tulaiRate
    });
  }, [bags, paseri, rate, muddatPercent, tulaiRate]);

  // Handle Autocomplete Lists
  const adatiyaPresets = useMemo(() => {
    const presets = settings?.presetAdatiyas || [];
    if (!adatiya) return presets;
    return presets.filter(a => a.toLowerCase().includes(adatiya.toLowerCase()));
  }, [settings, adatiya]);

  const kisanPresets = useMemo(() => {
    const presets = settings?.presetKisans || [];
    if (!kisan) return presets;
    return presets.filter(k => k.toLowerCase().includes(kisan.toLowerCase()));
  }, [settings, kisan]);

  // Form Submit Handler
  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    // Validations
    if (!parchiNo.toString().trim()) {
      newErrors.parchiNo = getTranslation(lang, 'requiredField');
    } else {
      // Check duplicate parchi number
      const isDuplicate = existingRecords.some(
        r => r.parchi_no.toString().trim() === parchiNo.toString().trim() && (!editingRecord || r.id !== editingRecord.id)
      );
      if (isDuplicate) {
        newErrors.parchiNo = getTranslation(lang, 'duplicateParchi');
      }
    }

    if (!date) newErrors.date = getTranslation(lang, 'requiredField');
    if (!adatiya.trim()) newErrors.adatiya = getTranslation(lang, 'requiredField');
    if (!kisan.trim()) newErrors.kisan = getTranslation(lang, 'requiredField');
    
    const parsedBags = parseInt(bags);
    if (isNaN(parsedBags) || parsedBags <= 0) {
      newErrors.bags = getTranslation(lang, 'mustBePositive');
    }

    const parsedPaseri = parseFloat(paseri || 0);
    if (isNaN(parsedPaseri) || parsedPaseri < 0) {
      newErrors.paseri = getTranslation(lang, 'mustBePositive');
    } else if (parsedPaseri > 11) {
      newErrors.paseri = getTranslation(lang, 'paseriLimit');
    }

    const parsedRate = parseFloat(rate);
    if (isNaN(parsedRate) || parsedRate <= 0) {
      newErrors.rate = getTranslation(lang, 'mustBePositive');
    }

    const parsedMuddat = parseFloat(muddatPercent || 0);
    if (isNaN(parsedMuddat) || parsedMuddat < 0) {
      newErrors.muddatPercent = getTranslation(lang, 'mustBePositive');
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Scroll to error if needed
      return;
    }

    // Call save handler
    onSave({
      parchi_no: parchiNo.toString().trim(),
      date,
      adatiya: adatiya.trim(),
      kisan: kisan.trim(),
      commodity,
      bags: parsedBags,
      paseri: parsedPaseri,
      rate: parsedRate,
      muddat_percent: parsedMuddat
    });
  };

  const currencySymbol = getTranslation(lang, 'currencySymbol');
  const weightUnit = getTranslation(lang, 'weightUnit');

  return (
    <section className="form-section">
      <div className="section-header">
        <h2 className="section-title">
          {editingRecord ? getTranslation(lang, 'editPurchase') : getTranslation(lang, 'newPurchase')}
        </h2>
        {editingRecord && (
          <button onClick={onCancel} className="btn btn-secondary btn-small">
            <X size={14} />
            <span>{lang === 'hi' ? 'संपादन रद्द करें' : 'Cancel Edit'}</span>
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="purchase-form-layout">
        
        {/* Left Side: Inputs */}
        <div className="form-inputs-container">
          <div className="form-grid">
            
            {/* Parchi No */}
            <div className={`form-group ${errors.parchiNo ? 'has-error' : ''}`}>
              <label htmlFor="parchi_no" className="form-label">{getTranslation(lang, 'parchiNo')} *</label>
              <input
                id="parchi_no"
                type="text"
                value={parchiNo}
                onChange={(e) => {
                  setParchiNo(e.target.value);
                  setErrors(prev => ({ ...prev, parchiNo: null }));
                }}
                placeholder="e.g. 1005"
                className="form-input"
                required
              />
              {errors.parchiNo && <span className="error-text">{errors.parchiNo}</span>}
            </div>

            {/* Date */}
            <div className={`form-group ${errors.date ? 'has-error' : ''}`}>
              <label htmlFor="date" className="form-label">{getTranslation(lang, 'date')} *</label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setErrors(prev => ({ ...prev, date: null }));
                }}
                className="form-input"
                required
              />
              {errors.date && <span className="error-text">{errors.date}</span>}
            </div>

            {/* Adatiya */}
            <div className={`form-group relative ${errors.adatiya ? 'has-error' : ''}`}>
              <label htmlFor="adatiya" className="form-label">{getTranslation(lang, 'adatiya')} *</label>
              <input
                id="adatiya"
                type="text"
                value={adatiya}
                onChange={(e) => {
                  setAdatiya(e.target.value);
                  setErrors(prev => ({ ...prev, adatiya: null }));
                }}
                onFocus={() => setShowAdatiyaPresets(true)}
                onBlur={() => setTimeout(() => setShowAdatiyaPresets(false), 200)}
                placeholder={lang === 'hi' ? 'आढ़तिया फर्म का नाम' : 'Agent Firm Name'}
                className="form-input"
                autoComplete="off"
                required
              />
              {showAdatiyaPresets && adatiyaPresets.length > 0 && (
                <ul className="autocomplete-list">
                  {adatiyaPresets.map(item => (
                    <li
                      key={item}
                      onMouseDown={() => {
                        setAdatiya(item);
                        setErrors(prev => ({ ...prev, adatiya: null }));
                      }}
                      className="autocomplete-item"
                    >
                      <Translated text={item} lang={lang} />
                    </li>
                  ))}
                </ul>
              )}
              {errors.adatiya && <span className="error-text">{errors.adatiya}</span>}
            </div>

            {/* Kisan */}
            <div className={`form-group relative ${errors.kisan ? 'has-error' : ''}`}>
              <label htmlFor="kisan" className="form-label">{getTranslation(lang, 'kisan')} *</label>
              <input
                id="kisan"
                type="text"
                value={kisan}
                onChange={(e) => {
                  setKisan(e.target.value);
                  setErrors(prev => ({ ...prev, kisan: null }));
                }}
                onFocus={() => setShowKisanPresets(true)}
                onBlur={() => setTimeout(() => setShowKisanPresets(false), 200)}
                placeholder={lang === 'hi' ? 'किसान का पूरा नाम' : "Farmer's Full Name"}
                className="form-input"
                autoComplete="off"
                required
              />
              {showKisanPresets && kisanPresets.length > 0 && (
                <ul className="autocomplete-list">
                  {kisanPresets.map(item => (
                    <li
                      key={item}
                      onMouseDown={() => {
                        setKisan(item);
                        setErrors(prev => ({ ...prev, kisan: null }));
                      }}
                      className="autocomplete-item"
                    >
                      <Translated text={item} lang={lang} />
                    </li>
                  ))}
                </ul>
              )}
              {errors.kisan && <span className="error-text">{errors.kisan}</span>}
            </div>

            {/* Commodity */}
            <div className="form-group">
              <label htmlFor="commodity" className="form-label">{getTranslation(lang, 'commodity')} *</label>
              <select
                id="commodity"
                value={commodity}
                onChange={(e) => setCommodity(e.target.value)}
                className="form-select"
              >
                <option value="Sarso">{getTranslation(lang, 'commodities').Sarso}</option>
                <option value="Wheat">{getTranslation(lang, 'commodities').Wheat}</option>
                <option value="Chana">{getTranslation(lang, 'commodities').Chana}</option>
                <option value="Soyabean">{getTranslation(lang, 'commodities').Soyabean}</option>
                <option value="Other">{getTranslation(lang, 'commodities').Other}</option>
              </select>
            </div>

            {/* Bags */}
            <div className={`form-group ${errors.bags ? 'has-error' : ''}`}>
              <label htmlFor="bags" className="form-label">{getTranslation(lang, 'bags')} *</label>
              <input
                id="bags"
                type="number"
                min="1"
                step="1"
                value={bags}
                onChange={(e) => {
                  setBags(e.target.value);
                  setErrors(prev => ({ ...prev, bags: null }));
                }}
                placeholder="e.g. 50"
                className="form-input form-input-large"
                required
              />
              {errors.bags && <span className="error-text">{errors.bags}</span>}
            </div>

            {/* Paseri */}
            <div className={`form-group ${errors.paseri ? 'has-error' : ''}`}>
              <label htmlFor="paseri" className="form-label">{getTranslation(lang, 'paseri')} (5 kg)</label>
              <input
                id="paseri"
                type="number"
                min="0"
                max="11"
                step="0.1"
                value={paseri}
                onChange={(e) => {
                  setPaseri(e.target.value);
                  setErrors(prev => ({ ...prev, paseri: null }));
                }}
                placeholder="e.g. 2"
                className="form-input form-input-large"
              />
              {errors.paseri && <span className="error-text">{errors.paseri}</span>}
            </div>

            {/* Rate */}
            <div className={`form-group ${errors.rate ? 'has-error' : ''}`}>
              <label htmlFor="rate" className="form-label">{getTranslation(lang, 'rate')} *</label>
              <input
                id="rate"
                type="number"
                min="0"
                step="0.01"
                value={rate}
                onChange={(e) => {
                  setRate(e.target.value);
                  setErrors(prev => ({ ...prev, rate: null }));
                }}
                placeholder="e.g. 5200"
                className="form-input form-input-large"
                required
              />
              {errors.rate && <span className="error-text">{errors.rate}</span>}
            </div>

            {/* Muddat Percent */}
            <div className={`form-group ${errors.muddatPercent ? 'has-error' : ''}`}>
              <label htmlFor="muddat_percent" className="form-label">{getTranslation(lang, 'muddatPercent')}</label>
              <input
                id="muddat_percent"
                type="number"
                min="0"
                step="0.1"
                value={muddatPercent}
                onChange={(e) => {
                  setMuddatPercent(e.target.value);
                  setErrors(prev => ({ ...prev, muddatPercent: null }));
                }}
                placeholder="e.g. 2"
                className="form-input"
              />
              {errors.muddatPercent && <span className="error-text">{errors.muddatPercent}</span>}
            </div>
          </div>

          {/* Action buttons inside form */}
          <div className="form-actions-row">
            <button
              type="submit"
              disabled={isSaving}
              className="btn btn-primary btn-large btn-submit"
            >
              {editingRecord ? (
                <>
                  <Edit3 size={20} />
                  <span>{isSaving ? getTranslation(lang, 'submitting') : getTranslation(lang, 'editPurchase')}</span>
                </>
              ) : (
                <>
                  <PlusCircle size={20} />
                  <span>{isSaving ? getTranslation(lang, 'submitting') : getTranslation(lang, 'newPurchase')}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Side: Real-time Calculation Panel */}
        <div className="form-calculations-panel single-calc-panel">
          <h3 className="calc-panel-title">
            <span>📊 {lang === 'hi' ? 'वास्तविक समय गणना' : 'Real-time Calculations'}</span>
            <span className="live-badge">Live</span>
          </h3>

          <div className="single-calc-container">
            <div className="weight-summary-card">
              {/* Hero Section */}
              <div className="weight-hero">
                <div className="hero-icon">⚖️</div>
                <div className="hero-text">
                  <span className="hero-label">{getTranslation(lang, 'weight')}</span>
                  <h3 className="hero-value">
                    {calcs.weight.toLocaleString()} <span className="hero-unit">{weightUnit}</span>
                  </h3>
                  <p className="hero-subvalue">
                    {Math.floor(calcs.weight / 100)} Qtl {calcs.weight % 100} kg
                  </p>
                </div>
              </div>

              {/* Itemized breakdown details */}
              <div className="weight-details-list">
                <div className="detail-item">
                  <span className="item-label">💼 {getTranslation(lang, 'bags')}</span>
                  <span className="item-value">
                    <strong>{bags || 0}</strong> bags ({ (parseInt(bags) || 0) * 60 } {weightUnit})
                  </span>
                </div>
                <div className="detail-item">
                  <span className="item-label">🌾 {getTranslation(lang, 'paseri')}</span>
                  <span className="item-value">
                    <strong>{paseri || 0}</strong> paseri ({ (parseFloat(paseri) || 0) * 5 } {weightUnit})
                  </span>
                </div>
                <div className="detail-item total-item">
                  <span className="item-label">📊 {lang === 'hi' ? 'कुल भार योग' : 'Calculated Sum'}</span>
                  <span className="item-value">
                    <strong>{calcs.weight.toLocaleString()} {weightUnit}</strong>
                  </span>
                </div>
              </div>

              {/* Formula Panel */}
              <div className="weight-formula-box">
                <span className="formula-title">{lang === 'hi' ? 'तौल गणना सूत्र' : 'Weight Calculation Formula'}</span>
                <code className="formula-code">
                  ({bags || 0} bags × 60) + ({paseri || 0} paseri × 5)
                </code>
              </div>
            </div>
          </div>
        </div>

      </form>
    </section>
  );
}
