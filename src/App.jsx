import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTranslation } from './translations';
import {
  getRecords,
  getSettings,
  addRecord,
  updateRecord,
  deleteRecord,
  updateSettings,
  resetDatabase
} from './mockDb';

// Import Components
import Header from './components/Header';
import PurchaseForm from './components/PurchaseForm';
import PurchaseList from './components/PurchaseList';
import SettingsModal from './components/SettingsModal';
import ReceiptModal from './components/ReceiptModal';
import { X } from 'lucide-react';

export default function App() {
  const queryClient = useQueryClient();

  // App UI State
  const [lang, setLang] = useState(() => localStorage.getItem('mandiledger_lang') || 'en');
  const [editingRecord, setEditingRecord] = useState(null);
  const [viewingRecord, setViewingRecord] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Sync language to localStorage
  useEffect(() => {
    localStorage.setItem('mandiledger_lang', lang);
  }, [lang]);

  // Toast Auto-dismiss
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  // Queries
  const { data: records = [], isLoading: recordsLoading } = useQuery({
    queryKey: ['records'],
    queryFn: getRecords
  });

  const { data: settings, isLoading: settingsLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: getSettings
  });

  // Mutations
  const addRecordMutation = useMutation({
    mutationFn: addRecord,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['records'] });
      showToast(getTranslation(lang, 'addSuccess'), 'success');
    },
    onError: (error) => {
      showToast(error.message, 'error');
    }
  });

  const updateRecordMutation = useMutation({
    mutationFn: ({ id, data }) => {
      const orig = records.find(r => r.id === id);
      if (orig && orig.date < new Date().toLocaleDateString('en-CA')) {
        throw new Error(getTranslation(lang, 'lockedTooltip'));
      }
      return updateRecord(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['records'] });
      setEditingRecord(null);
      showToast(getTranslation(lang, 'updateSuccess'), 'success');
    },
    onError: (error) => {
      showToast(error.message, 'error');
    }
  });

  const deleteRecordMutation = useMutation({
    mutationFn: (id) => {
      const orig = records.find(r => r.id === id);
      if (orig && orig.date < new Date().toLocaleDateString('en-CA')) {
        throw new Error(getTranslation(lang, 'lockedTooltip'));
      }
      return deleteRecord(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['records'] });
      showToast(getTranslation(lang, 'deleteSuccess'), 'success');
    },
    onError: (error) => {
      showToast(error.message, 'error');
    }
  });

  const updateSettingsMutation = useMutation({
    mutationFn: updateSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      queryClient.invalidateQueries({ queryKey: ['records'] }); // Recalculate weights/Tulai with new rate
      setIsSettingsOpen(false);
      showToast(getTranslation(lang, 'saveSuccess'), 'success');
    },
    onError: (error) => {
      showToast(error.message, 'error');
    }
  });

  const resetDbMutation = useMutation({
    mutationFn: resetDatabase,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['records'] });
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      setEditingRecord(null);
      setViewingRecord(null);
      showToast(lang === 'hi' ? 'डेटा सफलतापूर्वक रीसेट किया गया!' : 'Demo data reset successfully!', 'success');
    },
    onError: (error) => {
      showToast(error.message, 'error');
    }
  });

  // Handler for form submit (Add vs Edit)
  const handleSavePurchase = (formData) => {
    if (editingRecord) {
      updateRecordMutation.mutate({ id: editingRecord.id, data: formData });
    } else {
      addRecordMutation.mutate(formData);
    }
  };

  // Reset database confirmation
  const handleResetConfirm = () => {
    if (window.confirm(getTranslation(lang, 'resetConfirm'))) {
      resetDbMutation.mutate();
    }
  };

  const isMutationLoading =
    addRecordMutation.isPending ||
    updateRecordMutation.isPending ||
    deleteRecordMutation.isPending ||
    updateSettingsMutation.isPending ||
    resetDbMutation.isPending;

  return (
    <div className="app-container">
      {/* Toast Notification Banner */}
      {toast && (
        <div className={`toast-banner toast-${toast.type} slide-up`}>
          <div className="toast-content">
            <span className="toast-icon">
              {toast.type === 'success' ? '✅' : '❌'}
            </span>
            <span className="toast-message">{toast.message}</span>
          </div>
          <button onClick={() => setToast(null)} className="toast-close-btn">&times;</button>
        </div>
      )}

      {/* Header Panel */}
      <Header
        lang={lang}
        setLang={setLang}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onResetDb={handleResetConfirm}
        isResetting={resetDbMutation.isPending}
      />

      <main className="main-content">
        {/* Purchase Entry Form Section */}
        <PurchaseForm
          lang={lang}
          settings={settings}
          editingRecord={null}
          onSave={handleSavePurchase}
          onCancel={() => {}}
          isSaving={isMutationLoading}
          existingRecords={records}
        />

        {/* Purchase List Grid Section */}
        <PurchaseList
          records={records}
          lang={lang}
          onView={(record) => setViewingRecord(record)}
          onEdit={(record) => setEditingRecord(record)}
          onDelete={(id) => deleteRecordMutation.mutate(id)}
          isLoading={recordsLoading || settingsLoading}
        />
      </main>

      {/* Edit Purchase Modal Dialogue */}
      {editingRecord && (
        <div className="modal-backdrop">
          <div className="modal-container edit-modal-container slide-up">
            <div className="modal-header">
              <h3>
                ✏️ {lang === 'hi' ? 'खरीद प्रविष्टि संपादित करें' : 'Edit Purchase Entry'}{' '}
                <span className="edit-parchi-badge" style={{ backgroundColor: 'var(--primary)', color: 'white', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', marginLeft: '8px' }}>
                  #{editingRecord.parchi_no}
                </span>
              </h3>
              <button onClick={() => setEditingRecord(null)} className="close-btn" title={getTranslation(lang, 'close')}>
                <X size={20} />
              </button>
            </div>
            <div style={{ padding: '24px', overflowY: 'auto' }}>
              <PurchaseForm
                lang={lang}
                settings={settings}
                editingRecord={editingRecord}
                onSave={handleSavePurchase}
                onCancel={() => setEditingRecord(null)}
                isSaving={isMutationLoading}
                existingRecords={records}
              />
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal Dialogue */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        lang={lang}
        settings={settings}
        onSaveSettings={(newSettings) => updateSettingsMutation.mutate(newSettings)}
        isSaving={updateSettingsMutation.isPending}
      />

      {/* Printable Receipt Modal Dialogue */}
      <ReceiptModal
        isOpen={!!viewingRecord}
        onClose={() => setViewingRecord(null)}
        record={viewingRecord}
        lang={lang}
        settings={settings}
      />

      {/* Add Toast styles inside JSX or use index.css. We will add toast and key styles to index.css */}
      <style dangerouslySetInnerHTML={{__html: `
        .toast-banner {
          position: fixed;
          bottom: 24px;
          right: 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 24px;
          border-radius: 12px;
          z-index: 10000;
          box-shadow: 0 10px 30px rgba(0,0,0,0.15);
          width: 380px;
          max-width: calc(100vw - 48px);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .toast-success {
          background-color: rgba(24, 76, 52, 0.95);
          color: #e6f7ed;
          border-left: 5px solid #22c55e;
        }
        .toast-error {
          background-color: rgba(120, 20, 20, 0.95);
          color: #fde8e8;
          border-left: 5px solid #ef4444;
        }
        .toast-content {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .toast-icon {
          font-size: 18px;
        }
        .toast-message {
          font-size: 13.5px;
          font-weight: 600;
        }
        .toast-close-btn {
          background: none;
          border: none;
          color: currentColor;
          font-size: 20px;
          cursor: pointer;
          opacity: 0.7;
          transition: opacity 0.2s;
        }
        .toast-close-btn:hover {
          opacity: 1;
        }
      `}} />
    </div>
  );
}
