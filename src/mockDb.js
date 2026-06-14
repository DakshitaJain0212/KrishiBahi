import { calculatePurchaseFields } from './calculations';

const STORAGE_KEYS = {
  RECORDS: 'mandiledger_records',
  SETTINGS: 'mandiledger_settings'
};

const DEFAULT_SETTINGS = {
  tulaiRate: 8.5,
  presetAdatiyas: ["Ram & Sons", "Krishna Traders", "Balaji Enterprises", "Shree Shyam Agencies"],
  presetKisans: ["Ramesh Kumar", "Sohan Lal", "Jaipal Singh", "Harish Dhakad", "Vijay Yadav", "Suresh Sharma"]
};

const DEFAULT_RECORDS = [
  {
    id: "rec-1",
    parchi_no: "1001",
    date: "2026-06-12",
    adatiya: "Ram & Sons",
    kisan: "Ramesh Kumar",
    commodity: "Wheat",
    bags: 120,
    paseri: 2,
    rate: 2200,
    muddat_percent: 2,
    created_at: new Date("2026-06-12T10:00:00Z").toISOString(),
    updated_at: new Date("2026-06-12T10:00:00Z").toISOString()
  },
  {
    id: "rec-2",
    parchi_no: "1002",
    date: "2026-06-13",
    adatiya: "Krishna Traders",
    kisan: "Sohan Lal",
    commodity: "Sarso",
    bags: 80,
    paseri: 4,
    rate: 5400,
    muddat_percent: 2,
    created_at: new Date("2026-06-13T11:30:00Z").toISOString(),
    updated_at: new Date("2026-06-13T11:30:00Z").toISOString()
  },
  {
    id: "rec-3",
    parchi_no: "1003",
    date: "2026-06-14",
    adatiya: "Ram & Sons",
    kisan: "Jaipal Singh",
    commodity: "Chana",
    bags: 50,
    paseri: 0,
    rate: 4800,
    muddat_percent: 1.5,
    created_at: new Date("2026-06-14T09:15:00Z").toISOString(),
    updated_at: new Date("2026-06-14T09:15:00Z").toISOString()
  },
  {
    id: "rec-4",
    parchi_no: "1004",
    date: "2026-06-14",
    adatiya: "Balaji Enterprises",
    kisan: "Harish Dhakad",
    commodity: "Soyabean",
    bags: 150,
    paseri: 3,
    rate: 4200,
    muddat_percent: 2,
    created_at: new Date("2026-06-14T14:45:00Z").toISOString(),
    updated_at: new Date("2026-06-14T14:45:00Z").toISOString()
  }
];

// Seed initial data if none exists
export function initializeDb() {
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.RECORDS)) {
    localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(DEFAULT_RECORDS));
  }
}

// Helper for simulated network delay
const delay = (ms = 350) => new Promise(resolve => setTimeout(resolve, ms));

// Get current system settings
export async function getSettings() {
  await delay(100);
  initializeDb();
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS));
}

// Update system settings
export async function updateSettings(settings) {
  await delay(300);
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  return settings;
}

// Get all purchase records with auto calculations populated
export async function getRecords() {
  await delay(400); // slightly longer to show transition loaders
  initializeDb();
  const rawRecords = JSON.parse(localStorage.getItem(STORAGE_KEYS.RECORDS)) || [];
  const settings = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS)) || DEFAULT_SETTINGS;

  // Enhance records with dynamic calculations
  return rawRecords.map(record => {
    const calcs = calculatePurchaseFields({
      bags: record.bags,
      paseri: record.paseri,
      rate: record.rate,
      muddatPercent: record.muddat_percent,
      tulaiRate: settings.tulaiRate
    });

    return {
      ...record,
      ...calcs
    };
  }).sort((a, b) => new Date(b.date) - new Date(a.date) || b.parchi_no.localeCompare(a.parchi_no));
}

// Add a new purchase record
export async function addRecord(recordData) {
  await delay(500);
  initializeDb();
  const rawRecords = JSON.parse(localStorage.getItem(STORAGE_KEYS.RECORDS)) || [];

  // Check unique parchi_no
  const exists = rawRecords.some(r => r.parchi_no.toString().trim() === recordData.parchi_no.toString().trim());
  if (exists) {
    throw new Error("Parchi No already exists");
  }

  const newRecord = {
    ...recordData,
    id: `rec-${Date.now()}`,
    bags: parseInt(recordData.bags) || 0,
    paseri: parseFloat(recordData.paseri) || 0,
    rate: parseFloat(recordData.rate) || 0,
    muddat_percent: parseFloat(recordData.muddat_percent) || 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  rawRecords.push(newRecord);
  localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(rawRecords));
  return newRecord;
}

// Update an existing purchase record
export async function updateRecord(id, recordData) {
  await delay(500);
  initializeDb();
  const rawRecords = JSON.parse(localStorage.getItem(STORAGE_KEYS.RECORDS)) || [];

  // Check unique parchi_no excluding itself
  const exists = rawRecords.some(r => r.id !== id && r.parchi_no.toString().trim() === recordData.parchi_no.toString().trim());
  if (exists) {
    throw new Error("Parchi No already exists");
  }

  const recordIndex = rawRecords.findIndex(r => r.id === id);
  if (recordIndex === -1) {
    throw new Error("Record not found");
  }

  const updatedRecord = {
    ...rawRecords[recordIndex],
    ...recordData,
    bags: parseInt(recordData.bags) || 0,
    paseri: parseFloat(recordData.paseri) || 0,
    rate: parseFloat(recordData.rate) || 0,
    muddat_percent: parseFloat(recordData.muddat_percent) || 0,
    updated_at: new Date().toISOString()
  };

  rawRecords[recordIndex] = updatedRecord;
  localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(rawRecords));
  return updatedRecord;
}

// Delete a purchase record
export async function deleteRecord(id) {
  await delay(400);
  initializeDb();
  let rawRecords = JSON.parse(localStorage.getItem(STORAGE_KEYS.RECORDS)) || [];
  rawRecords = rawRecords.filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(rawRecords));
  return id;
}

// Reset data to defaults
export async function resetDatabase() {
  await delay(600);
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
  localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(DEFAULT_RECORDS));
  return { success: true };
}
