import React, { createContext, useContext, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import i18n from '../i18n';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const { t } = useTranslation();
  const [language, setLanguageState] = useState(() => {
    return i18n.language || localStorage.getItem('portal_language') || 'en';
  });

  const changeLanguage = (newLang) => {
    setLanguageState(newLang);
    localStorage.setItem('portal_language', newLang);
    i18n.changeLanguage(newLang);
  };

  useEffect(() => {
    const handleLanguageChanged = (lng) => {
      setLanguageState(lng);
    };
    i18n.on('languageChanged', handleLanguageChanged);
    return () => {
      i18n.off('languageChanged', handleLanguageChanged);
    };
  }, []);

  return (
    <LanguageContext.Provider value={{ language, setLanguage: changeLanguage, t, i18n }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    return {
      language: i18n.language || 'en',
      setLanguage: (lang) => i18n.changeLanguage(lang),
      t: (key) => i18n.t(key),
      i18n,
    };
  }
  return context;
}
