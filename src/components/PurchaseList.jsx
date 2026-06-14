import React, { useState, useMemo } from 'react';
import { getTranslation } from '../translations';
import { Search, Eye, Edit2, Trash2, Download, Printer, Filter, X } from 'lucide-react';
import Translated from './Translated';

export default function PurchaseList({
  records = [],
  lang,
  onView,
  onEdit,
  onDelete,
  isLoading
}) {
  // Filter States
  const [search, setSearch] = useState('');
  const todayStr = useMemo(() => new Date().toLocaleDateString('en-CA'), []);
  const [commodityFilter, setCommodityFilter] = useState('');
  const [adatiyaFilter, setAdatiyaFilter] = useState('');
  const [kisanFilter, setKisanFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Collect distinct values for dropdown filters
  const filterOptions = useMemo(() => {
    const adatiyas = new Set();
    const kisans = new Set();
    records.forEach(r => {
      if (r.adatiya) adatiyas.add(r.adatiya);
      if (r.kisan) kisans.add(r.kisan);
    });
    return {
      adatiyas: Array.from(adatiyas).sort(),
      kisans: Array.from(kisans).sort()
    };
  }, [records]);

  // Apply filters
  const filteredRecords = useMemo(() => {
    return records.filter(r => {
      // Search text (Parchi, Kisan, Adatiya)
      if (search) {
        const query = search.toLowerCase();
        const matchParchi = r.parchi_no?.toString().toLowerCase().includes(query);
        const matchKisan = r.kisan?.toLowerCase().includes(query);
        const matchAdatiya = r.adatiya?.toLowerCase().includes(query);
        if (!matchParchi && !matchKisan && !matchAdatiya) return false;
      }

      // Commodity
      if (commodityFilter && r.commodity !== commodityFilter) {
        return false;
      }

      // Adatiya
      if (adatiyaFilter && r.adatiya !== adatiyaFilter) {
        return false;
      }

      // Kisan
      if (kisanFilter && r.kisan !== kisanFilter) {
        return false;
      }

      // Date Range
      if (startDate && r.date && r.date < startDate) {
        return false;
      }
      if (endDate && r.date && r.date > endDate) {
        return false;
      }

      return true;
    });
  }, [records, search, commodityFilter, adatiyaFilter, kisanFilter, startDate, endDate]);

  const clearFilters = () => {
    setSearch('');
    setCommodityFilter('');
    setAdatiyaFilter('');
    setKisanFilter('');
    setStartDate('');
    setEndDate('');
  };

  // CSV Exporter (Excel-compatible with UTF-8 BOM)
  const exportToCSV = () => {
    const headers = [
      getTranslation(lang, 'parchiNo'),
      getTranslation(lang, 'date'),
      getTranslation(lang, 'kisan'),
      getTranslation(lang, 'adatiya'),
      getTranslation(lang, 'bags'),
      getTranslation(lang, 'paseri'),
      getTranslation(lang, 'commodity'),
      getTranslation(lang, 'weight'),
      getTranslation(lang, 'rate'),
      getTranslation(lang, 'grossAmount'),
      getTranslation(lang, 'tulai'),
      getTranslation(lang, 'muddatPercent'),
      getTranslation(lang, 'muddatAmount'),
      getTranslation(lang, 'finalAmount')
    ];

    const rows = filteredRecords.map(r => [
      r.parchi_no,
      r.date,
      `"${r.kisan.replace(/"/g, '""')}"`,
      `"${r.adatiya.replace(/"/g, '""')}"`,
      r.bags,
      r.paseri,
      getTranslation(lang, 'commodities')[r.commodity] || r.commodity,
      r.weight,
      r.rate,
      r.grossAmount,
      r.tulai,
      r.muddatPercent,
      r.muddatAmount,
      r.finalAmount
    ]);

    const csvContent = 
      "\uFEFF" + // UTF-8 BOM
      [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `MandiLedger_Report_${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Simple Print helper for table
  const handlePrintList = () => {
    window.print();
  };

  const currencySymbol = getTranslation(lang, 'currencySymbol');
  const weightUnit = getTranslation(lang, 'weightUnit');

  // Calculate cumulative ledger totals
  const totals = useMemo(() => {
    let tGross = 0;
    let tBags = 0;
    let tPaseri = 0;
    let tWeight = 0;

    filteredRecords.forEach(r => {
      tGross += r.grossAmount || 0;
      tBags += parseInt(r.bags) || 0;
      tPaseri += parseFloat(r.paseri) || 0;
      tWeight += parseFloat(r.weight) || 0;
    });

    const addBags = Math.floor(tPaseri / 12);
    const remPaseri = tPaseri % 12;

    return {
      gross: tGross,
      bags: tBags + addBags,
      paseri: remPaseri,
      weight: tWeight
    };
  }, [filteredRecords]);

  // Group records by Date with daily totals
  const groupedRecords = useMemo(() => {
    const groups = {};
    filteredRecords.forEach(r => {
      const d = r.date || '';
      if (!groups[d]) groups[d] = [];
      groups[d].push(r);
    });

    return Object.keys(groups)
      .sort((a, b) => new Date(b) - new Date(a))
      .map(date => {
        const records = groups[date];
        let subBags = 0;
        let subPaseri = 0;
        let subGross = 0;
        let subWeight = 0;
        
        records.forEach(r => {
          subBags += parseInt(r.bags) || 0;
          subPaseri += parseFloat(r.paseri) || 0;
          subGross += parseFloat(r.grossAmount) || 0;
          subWeight += parseFloat(r.weight) || 0;
        });

        const addBags = Math.floor(subPaseri / 12);
        const remPaseri = subPaseri % 12;

        return {
          date,
          records,
          subBags: subBags + addBags,
          subPaseri: remPaseri,
          subGross,
          subWeight
        };
      });
  }, [filteredRecords]);

  // Format date helper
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
    <section className="list-section hide-on-print">
      <div className="list-section-header">
        <h2 className="section-title">{getTranslation(lang, 'recordList')}</h2>
        
        {/* Export / Action Buttons */}
        <div className="list-actions">
          <button
            onClick={exportToCSV}
            disabled={filteredRecords.length === 0}
            className="btn btn-secondary btn-icon"
            title={getTranslation(lang, 'exportExcel')}
          >
            <Download size={16} />
            <span>{getTranslation(lang, 'exportExcel')}</span>
          </button>
          
          <button
            onClick={handlePrintList}
            disabled={filteredRecords.length === 0}
            className="btn btn-secondary btn-icon"
            title={getTranslation(lang, 'exportPDF')}
          >
            <Printer size={16} />
            <span>{getTranslation(lang, 'exportPDF')}</span>
          </button>
        </div>
      </div>

      {/* Filters Form Panel */}
      <div className="filter-panel">
        <div className="search-bar-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={getTranslation(lang, 'search')}
            className="search-input"
          />
          {search && (
            <button onClick={() => setSearch('')} className="clear-search-btn">
              <X size={16} />
            </button>
          )}
        </div>

        <div className="filter-controls-grid">
          {/* Commodity Filter */}
          <div className="filter-group">
            <select
              value={commodityFilter}
              onChange={(e) => setCommodityFilter(e.target.value)}
              className="filter-select"
            >
              <option value="">{getTranslation(lang, 'allCommodities')}</option>
              <option value="Sarso">{getTranslation(lang, 'commodities').Sarso}</option>
              <option value="Wheat">{getTranslation(lang, 'commodities').Wheat}</option>
              <option value="Chana">{getTranslation(lang, 'commodities').Chana}</option>
              <option value="Soyabean">{getTranslation(lang, 'commodities').Soyabean}</option>
              <option value="Other">{getTranslation(lang, 'commodities').Other}</option>
            </select>
          </div>

          {/* Adatiya Filter */}
          <div className="filter-group">
            <select
              value={adatiyaFilter}
              onChange={(e) => setAdatiyaFilter(e.target.value)}
              className="filter-select"
            >
              <option value="">{getTranslation(lang, 'allAdatiyas')}</option>
              {filterOptions.adatiyas.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          {/* Kisan Filter */}
          <div className="filter-group">
            <select
              value={kisanFilter}
              onChange={(e) => setKisanFilter(e.target.value)}
              className="filter-select"
            >
              <option value="">{getTranslation(lang, 'allKisans')}</option>
              {filterOptions.kisans.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div className="filter-group date-filter">
            <span className="filter-date-label">{getTranslation(lang, 'startDate')}</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="filter-date-input"
            />
          </div>

          {/* End Date */}
          <div className="filter-group date-filter">
            <span className="filter-date-label">{getTranslation(lang, 'endDate')}</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="filter-date-input"
            />
          </div>

          {/* Clear Button */}
          {(search || commodityFilter || adatiyaFilter || kisanFilter || startDate || endDate) && (
            <button onClick={clearFilters} className="btn-clear-filters text-red btn-icon">
              <X size={14} />
              <span>{getTranslation(lang, 'clearFilters')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Ledger Table */}
      <div className="table-responsive-container">
        {isLoading ? (
          <div className="table-skeleton-container">
            <div className="skeleton-row header-skeleton"></div>
            <div className="skeleton-row"></div>
            <div className="skeleton-row"></div>
            <div className="skeleton-row"></div>
          </div>
        ) : groupedRecords.length === 0 ? (
          <div className="table-empty-state">
            <div className="empty-icon">📂</div>
            <p>{getTranslation(lang, 'noRecords')}</p>
          </div>
        ) : (
          <table className="ledger-table">
            <thead>
              <tr>
                <th>{getTranslation(lang, 'parchiNo')}</th>
                <th>{getTranslation(lang, 'kisan')}</th>
                <th>{getTranslation(lang, 'adatiya')}</th>
                <th className="text-right">{getTranslation(lang, 'bags')}</th>
                <th className="text-right">{getTranslation(lang, 'paseri')}</th>
                <th className="text-right">{getTranslation(lang, 'weight')}</th>
                <th>{getTranslation(lang, 'commodity')}</th>
                <th className="text-right">{getTranslation(lang, 'rate')}</th>
                <th className="text-right">{getTranslation(lang, 'grossAmount')}</th>
                <th className="text-center">{getTranslation(lang, 'actions')}</th>
              </tr>
            </thead>
            {groupedRecords.map((group) => (
              <tbody key={group.date}>
                {/* Date Header Separator Row */}
                <tr className="date-group-header-row">
                  <td colSpan="10" className="date-group-header">
                    📅 <strong>{formatDate(group.date)}</strong>
                  </td>
                </tr>

                {/* Group Records */}
                {group.records.map((r) => {
                  const isLocked = r.date < todayStr;
                  return (
                    <tr key={r.id} className="ledger-row animate-fade-in">
                      <td>
                        <strong>#{r.parchi_no}</strong>{' '}
                        {isLocked && (
                          <span 
                            style={{ cursor: 'help', fontSize: '11px' }} 
                            title={getTranslation(lang, 'lockedTooltip')}
                          >
                            🔒
                          </span>
                        )}
                      </td>
                      <td className="truncate-text" title={r.kisan}>
                        <Translated text={r.kisan} lang={lang} />
                      </td>
                      <td className="truncate-text" title={r.adatiya}>
                        <Translated text={r.adatiya} lang={lang} />
                      </td>
                      <td className="text-right">{r.bags}</td>
                      <td className="text-right">{r.paseri}</td>
                      <td className="text-right font-semibold">
                        {r.weight?.toLocaleString()} {weightUnit}
                      </td>
                      <td>
                        <span className={`commodity-badge badge-${r.commodity}`}>
                          {getTranslation(lang, 'commodities')[r.commodity] || r.commodity}
                        </span>
                      </td>
                      <td className="text-right">{currencySymbol}{r.rate?.toLocaleString()}</td>
                      <td className="text-right font-semibold text-green">
                        {currencySymbol}{r.grossAmount?.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="text-center table-actions-cell">
                        <div className="table-actions-group">
                          <button
                            onClick={() => onView(r)}
                            className="btn-action btn-view"
                            title={getTranslation(lang, 'viewReceipt')}
                          >
                            <Eye size={16} />
                          </button>
                          {!isLocked && (
                            <>
                              <button
                                onClick={() => onEdit(r)}
                                className="btn-action btn-edit"
                                title={getTranslation(lang, 'edit')}
                              >
                                <Edit2 size={16} />
                              </button>
                              <button
                                onClick={() => {
                                  if (window.confirm(getTranslation(lang, 'confirmDelete'))) {
                                    onDelete(r.id);
                                  }
                                }}
                                className="btn-action btn-delete"
                                title={getTranslation(lang, 'delete')}
                              >
                                <Trash2 size={16} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {/* Date Group Subtotal Row */}
                <tr className="date-group-subtotal-row">
                  <td colSpan="2" className="subtotal-label">
                    <strong>{lang === 'hi' ? 'दैनिक योग' : 'Daily Subtotal'}</strong>
                  </td>
                  <td></td>
                  <td className="text-right font-bold">{group.subBags}</td>
                  <td className="text-right font-bold">{group.subPaseri}</td>
                  <td className="text-right font-bold">{group.subWeight?.toLocaleString()} {weightUnit}</td>
                  <td colSpan="2"></td>
                  <td className="text-right font-bold text-green">
                    {currencySymbol}{group.subGross.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td></td>
                </tr>
              </tbody>
            ))}
            <tfoot>
              <tr className="ledger-footer-row">
                <td colSpan="2"><strong>{lang === 'hi' ? 'कुल योग' : 'Grand Total'}</strong></td>
                <td></td>
                <td className="text-right font-bold"><strong>{totals.bags}</strong></td>
                <td className="text-right font-bold"><strong>{totals.paseri}</strong></td>
                <td className="text-right font-bold"><strong>{totals.weight?.toLocaleString()} {weightUnit}</strong></td>
                <td colSpan="2"></td>
                <td className="text-right text-green font-bold">
                  <strong>{currencySymbol}{totals.gross.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong>
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>
    </section>
  );
}
