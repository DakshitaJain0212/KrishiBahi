// Dynamic Translation Service using MyMemory Translation API
// Caches results in localStorage to prevent redundant API calls

const CACHE_KEY = 'mandiledger_api_translations';

// Load cache from localStorage
function getCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) || {};
  } catch (e) {
    return {};
  }
}

// Save cache to localStorage
function saveCache(cache) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch (e) {
    console.error('Failed to save translation cache', e);
  }
}

// Detect if string contains Devanagari (Hindi) characters
export function isHindi(text) {
  const devanagariRegex = /[\u0900-\u097F]/;
  return devanagariRegex.test(text);
}

/**
 * Translates text dynamically to the target language (en or hi)
 * @param {string} text - The input text to translate
 * @param {string} targetLang - The target language ('en' or 'hi')
 */
export async function translateText(text, targetLang) {
  if (!text || typeof text !== 'string') return text;
  const cleanText = text.trim();
  if (!cleanText) return text;

  const textIsHindi = isHindi(cleanText);

  // If already in target language, return it directly
  if (targetLang === 'hi' && textIsHindi) return cleanText;
  if (targetLang === 'en' && !textIsHindi) return cleanText;

  const cache = getCache();
  const cacheKey = `${targetLang}:${cleanText.toLowerCase()}`;

  // Check cache first
  if (cache[cacheKey]) {
    return cache[cacheKey];
  }

  // Determine language pair
  const sourceLang = textIsHindi ? 'hi' : 'en';
  const destLang = targetLang; // 'en' or 'hi'
  const langPair = `${sourceLang}|${destLang}`;

  try {
    const response = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(cleanText)}&langpair=${langPair}`
    );
    
    if (!response.ok) {
      throw new Error('Translation API response error');
    }

    const data = await response.json();
    const translatedText = data.responseData?.translatedText;

    if (translatedText) {
      // Save to cache
      cache[cacheKey] = translatedText;
      saveCache(cache);
      return translatedText;
    }

    return cleanText;
  } catch (err) {
    console.warn('Dynamic translation failed, falling back to original text:', err);
    return cleanText;
  }
}
