import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Dynamically resolve the backend host so physical devices work too.
// On web → localhost. On Expo Go / device → use the same host as the dev server.
const getApiUrl = () => {
    if (Platform.OS === 'web') return 'http://localhost:5000/api';
    const host =
        Constants.expoConfig?.hostUri?.split(':')[0] ??
        Constants.manifest?.debuggerHost?.split(':')[0] ??
        'localhost';
    return `http://${host}:5000/api`;
};

const API_URL = getApiUrl();

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(
    async (config) => {
        const providerToken = await AsyncStorage.getItem('providerToken');
        const userToken = await AsyncStorage.getItem('userToken');
        // Prefer main app session — stale providerToken must not override a valid userToken (breaks /centers/owned etc.)
        const token = userToken || providerToken;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
