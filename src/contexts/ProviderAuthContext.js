import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginProvider, logoutProvider } from '../services/providerApi';

export const ProviderAuthContext = createContext();

export const ProviderAuthProvider = ({ children }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [providerToken, setProviderToken] = useState(null);
    const [providerInfo, setProviderInfo] = useState(null);

    const login = async (email, password) => {
        const result = await loginProvider(email, password);
        if (result.success) {
            setProviderInfo(result.provider);
            setProviderToken(result.token);
        }
        return result;
    };

    const logout = async () => {
        await logoutProvider();
        setProviderToken(null);
        setProviderInfo(null);
    };

    const isLoggedIn = async () => {
        try {
            setIsLoading(true);
            let token = await AsyncStorage.getItem('providerToken');
            let info = await AsyncStorage.getItem('providerInfo');

            if (token && info) {
                setProviderToken(token);
                setProviderInfo(JSON.parse(info));
            }
            setIsLoading(false);
        } catch (e) {
            console.log(`Provider isLoggedIn error: ${e}`);
            setIsLoading(false);
        }
    };

    useEffect(() => {
        isLoggedIn();
    }, []);

    return (
        <ProviderAuthContext.Provider value={{ login, logout, isLoading, providerToken, providerInfo }}>
            {children}
        </ProviderAuthContext.Provider>
    );
};