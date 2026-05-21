import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [userToken, setUserToken] = useState(null);
    const [userInfo, setUserInfo] = useState(null);

    const login = async (email, password) => {
        try {
            const res = await api.post('/users/login', { email, password });
            setUserInfo(res.data);
            setUserToken(res.data.token);
            await AsyncStorage.setItem('userToken', res.data.token);
            await AsyncStorage.setItem('userInfo', JSON.stringify(res.data));
            await AsyncStorage.removeItem('providerToken');
            await AsyncStorage.removeItem('providerInfo');
            return { success: true, userInfo: res.data };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Login failed' };
        }
    };

    const register = async (userData) => {
        try {
            await api.post('/users', userData);
            // Do NOT auto-login — redirect to login page after registration
            return { success: true };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Registration failed' };
        }
    };

    const logout = async () => {
        setUserToken(null);
        setUserInfo(null);
        await AsyncStorage.removeItem('userToken');
        await AsyncStorage.removeItem('userInfo');
        await AsyncStorage.removeItem('providerToken');
        await AsyncStorage.removeItem('providerInfo');
    };

    const forgotPassword = async (email) => {
        try {
            await api.post('/users/forgot-password', { email });
            return { success: true };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Failed to send reset code' };
        }
    };

    const resetPassword = async (email, otp, newPassword) => {
        try {
            await api.post('/users/reset-password', { email, otp, newPassword });
            return { success: true };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Password reset failed' };
        }
    };

    const isLoggedIn = async () => {
        try {
            setIsLoading(true);
            let token = await AsyncStorage.getItem('userToken');
            let info = await AsyncStorage.getItem('userInfo');

            if (token && info) {
                setUserToken(token);
                setUserInfo(JSON.parse(info));
                api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            }
            setIsLoading(false);
        } catch (e) {
            console.log(`isLoggedIn error: ${e}`);
            setIsLoading(false);
        }
    };

    useEffect(() => {
        isLoggedIn();
    }, []);

    const updateProfile = async (userData) => {
        try {
            console.log('Updating profile with:', userData);
            const res = await api.put('/users/profile', userData);
            console.log('Update response:', res.data);
            setUserInfo(res.data);
            setUserToken(res.data.token);
            await AsyncStorage.setItem('userInfo', JSON.stringify(res.data));
            await AsyncStorage.setItem('userToken', res.data.token);
            api.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
            return { success: true };
        } catch (error) {
            console.error('Update Profile Error:', error.response?.data || error.message);
            return { success: false, message: error.response?.data?.message || 'Update failed' };
        }
    };

    const updatePassword = async (passwordData) => {
        try {
            await api.put('/users/change-password', passwordData);
            return { success: true };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Password update failed' };
        }
    };

    return (
        <AuthContext.Provider value={{ 
            login, logout, register, forgotPassword, resetPassword, 
            updateProfile, updatePassword,
            isLoading, userToken, userInfo 
        }}>
            {children}
        </AuthContext.Provider>
    );
};
