import React, { useState, useEffect } from 'react';
import { translateText } from '../translatorService';

export default function Translated({ text, lang }) {
  const [displayValue, setDisplayValue] = useState(text);
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    let active = true;

    async function handleTranslation() {
      if (!text) return;
      
      // Instantly set to original text to avoid empty spaces
      setDisplayValue(text);

      try {
        setTranslating(true);
        const translated = await translateText(text, lang);
        
        if (active) {
          setDisplayValue(translated);
          setTranslating(false);
        }
      } catch (err) {
        if (active) {
          setDisplayValue(text);
          setTranslating(false);
        }
      }
    }

    handleTranslation();

    return () => {
      active = false;
    };
  }, [text, lang]);

  return (
    <span className={translating ? 'translating-text' : ''}>
      {displayValue}
    </span>
  );
}
