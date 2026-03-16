import React, { createContext, ReactNode, useCallback, useContext, useState } from 'react';
import { t, Locale, TranslationKey } from '@/constants/translations';

interface LocaleContextType {
    locale: Locale;
    setLocale: (locale: Locale) => void;
    t: (key: TranslationKey) => string;
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

export const LocaleProvider = ({ children }: { children: ReactNode }) => {
    const [locale, setLocale] = useState<Locale>('fr');

    const translate = useCallback(
        (key: TranslationKey) => t(locale, key),
        [locale]
    );

    return (
        <LocaleContext.Provider value={{ locale, setLocale, t: translate }}>
            {children}
        </LocaleContext.Provider>
    );
};

export const useLocale = () => {
    const context = useContext(LocaleContext);
    if (!context) throw new Error('useLocale must be used within a LocaleProvider');
    return context;
};

export default LocaleContext;
