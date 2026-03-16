import React, { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DARK_MODE_KEY = 'app_dark_mode';

interface AppThemeContextType {
    isDark: boolean;
    toggleDark: () => void;
}

const AppThemeContext = createContext<AppThemeContextType | undefined>(undefined);

export const AppThemeProvider = ({ children }: { children: ReactNode }) => {
    const systemScheme = useColorScheme();
    const [isDark, setIsDark] = useState<boolean>(systemScheme === 'dark');
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        AsyncStorage.getItem(DARK_MODE_KEY).then(val => {
            if (val !== null) {
                setIsDark(val === 'true');
            }
            setLoaded(true);
        });
    }, []);

    const toggleDark = useCallback(() => {
        setIsDark(prev => {
            const next = !prev;
            AsyncStorage.setItem(DARK_MODE_KEY, String(next));
            return next;
        });
    }, []);

    if (!loaded) return null;

    return (
        <AppThemeContext.Provider value={{ isDark, toggleDark }}>
            {children}
        </AppThemeContext.Provider>
    );
};

export const useAppTheme = () => {
    const context = useContext(AppThemeContext);
    if (!context) throw new Error('useAppTheme must be used within AppThemeProvider');
    return context;
};
