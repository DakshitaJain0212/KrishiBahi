import React from 'react';
import { getTranslation } from '../translations';
import { X, Printer } from 'lucide-react';
import Translated from './Translated';

export default function ReceiptModal({ isOpen, onClose, record, lang, settings }) {
  if (!isOpen || !record) return null;

  const currencySymbol = getTranslation(lang, 'currencySymbol');
  const weightUnit = getTranslation(lang, 'weightUnit');

  const handlePrint = () => {
    window.print();
  };

  // Helper to format dates nicely
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="modal-backdrop receipt-modal-backdrop">
      <div className="modal-container receipt-modal-container slide-up">
        {/* Modal Header */}
        <div className="modal-header hide-on-print">
          <h3>{getTranslation(lang, 'viewReceipt')}</h3>
          <div className="header-actions">
            <button onClick={handlePrint} className="btn btn-primary btn-icon" title={getTranslation(lang, 'printReceipt')}>
              <Printer size={18} />
              <span>{getTranslation(lang, 'printReceipt')}</span>
            </button>
            <button onClick={onClose} className="close-btn" title={getTranslation(lang, 'close')}>
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Printable Receipt Paper */}
        <div className="receipt-paper" id="printable-receipt">
          {/* Watermark / Decorative Agro Background */}
          <div className="receipt-watermark">🌾</div>

          {/* Receipt Header */}
          <div className="receipt-header">
            <div className="receipt-logo">🌾</div>
            <div className="receipt-title-group">
              <h2 className="receipt-main-title">{getTranslation(lang, 'title')}</h2>
              <p className="receipt-subtitle">{getTranslation(lang, 'subtitle')}</p>
              <h3 className="receipt-doc-title">{getTranslation(lang, 'receiptTitle')}</h3>
            </div>
          </div>

          <hr className="receipt-divider" />

          {/* Meta Information Grid */}
          <div className="receipt-meta-grid">
            <div className="meta-col">
              <span className="meta-label">{getTranslation(lang, 'parchiNo')}:</span>
              <span className="meta-value highlight-value">#{record.parchi_no}</span>
            </div>
            <div className="meta-col text-right">
              <span className="meta-label">{getTranslation(lang, 'date')}:</span>
              <span className="meta-value">{formatDate(record.date)}</span>
            </div>
          </div>

          {/* Parties Grid */}
          <div className="receipt-parties-box">
            <div className="party-row">
              <span className="party-label">{getTranslation(lang, 'adatiya')}:</span>
              <span className="party-name">
                <Translated text={record.adatiya} lang={lang} />
              </span>
            </div>
            <div className="party-row">
              <span className="party-label">{getTranslation(lang, 'kisan')}:</span>
              <span className="party-name">
                <Translated text={record.kisan} lang={lang} />
              </span>
            </div>
            <div className="party-row">
              <span className="party-label">{getTranslation(lang, 'commodity')}:</span>
              <span className="party-name badge-commodity">
                {getTranslation(lang, 'commodities')[record.commodity] || record.commodity}
              </span>
            </div>
          </div>

          {/* Measurements Table */}
          <table className="receipt-table">
            <thead>
              <tr>
                <th>{lang === 'hi' ? 'विवरण' : 'Particulars'}</th>
                <th className="text-right">{lang === 'hi' ? 'मात्रा' : 'Quantity / Rates'}</th>
                <th className="text-right">{lang === 'hi' ? 'गणना' : 'Calculation'}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{getTranslation(lang, 'bags')}</td>
                <td className="text-right">{record.bags}</td>
                <td className="text-right">-</td>
              </tr>
              <tr>
                <td>{getTranslation(lang, 'paseri')}</td>
                <td className="text-right">{record.paseri}</td>
                <td className="text-right">-</td>
              </tr>
              <tr className="row-highlight">
                <td><strong>{getTranslation(lang, 'weight')}</strong></td>
                <td className="text-right" colSpan="2">
                  <strong>{record.weight?.toLocaleString()} {weightUnit}</strong>
                  <span className="receipt-weight-sub">
                    ({Math.floor(record.weight / 100)} Qtl {record.weight % 100} kg)
                  </span>
                </td>
              </tr>
              <tr>
                <td>{getTranslation(lang, 'rate')}</td>
                <td className="text-right">{currencySymbol}{record.rate?.toLocaleString()} / Qtl</td>
                <td className="text-right">-</td>
              </tr>
              <tr className="row-highlight">
                <td><strong>{getTranslation(lang, 'grossAmount')}</strong></td>
                <td className="text-right">-</td>
                <td className="text-right"><strong>{currencySymbol}{record.grossAmount?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong></td>
              </tr>

              {/* Deductions section */}
              <tr className="deduction-row">
                <td>
                  {getTranslation(lang, 'tulai')}{' '}
                  <span className="deduction-sub">
                    ({record.paseri > 5 ? `${record.bags} + 1` : record.bags} bags × ₹{(settings?.tulaiRate || 8.5).toFixed(2)})
                  </span>
                </td>
                <td className="text-right">-</td>
                <td className="text-right text-red">- {currencySymbol}{record.tulai?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
              </tr>
              <tr className="row-subtotal">
                <td>{getTranslation(lang, 'netAmount')}</td>
                <td className="text-right">-</td>
                <td className="text-right">{currencySymbol}{record.netAmount?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
              </tr>
              <tr className="deduction-row">
                <td>{getTranslation(lang, 'muddatAmount')} <span className="deduction-sub">({record.muddatPercent}%)</span></td>
                <td className="text-right">-</td>
                <td className="text-right text-red">- {currencySymbol}{record.muddatAmount?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
              </tr>

              {/* Final Payable */}
              <tr className="row-total">
                <td><strong>{getTranslation(lang, 'finalAmount')}</strong></td>
                <td className="text-right">-</td>
                <td className="text-right highlight-total-box">
                  <strong>{currencySymbol}{record.finalAmount?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong>
                </td>
              </tr>
            </tbody>
          </table>

          {/* Amount in words mock (Hindi/English) */}
          <div className="amount-in-words">
            <span className="words-label">{lang === 'hi' ? 'राशि शब्दों में:' : 'Amount in words:'}</span>
            <span className="words-value">
              {lang === 'hi'
                ? 'अंतिम गणना के अनुसार शुद्ध भुगतान योग्य राशि।'
                : 'Net payable amount calculated as per Mandi settlement rules.'}
            </span>
          </div>

          {/* Signature lines */}
          <div className="receipt-signatures">
            <div className="signature-box">
              <div className="signature-line"></div>
              <span className="signature-label">{lang === 'hi' ? 'किसान के हस्ताक्षर' : "Farmer's Signature"}</span>
            </div>
            <div className="signature-box text-right">
              <div className="signature-line"></div>
              <span className="signature-label">{getTranslation(lang, 'authorizedSign')}</span>
            </div>
          </div>

          {/* Receipt Footer */}
          <div className="receipt-footer-text">
            <p>{lang === 'hi' ? 'धन्यवाद! आपकी समृद्धि हमारा ध्येय है।' : 'Thank you for choosing MandiLedger.'}</p>
            <span className="timestamp">Generated on: {new Date().toLocaleString()}</span>
          </div>
        </div>

        {/* Modal Actions Footer */}
        <div className="modal-footer hide-on-print">
          <button onClick={onClose} className="btn btn-secondary">
            {getTranslation(lang, 'close')}
          </button>
        </div>
      </div>
    </div>
  );
}
