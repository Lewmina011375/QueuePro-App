import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './api';

// Auth APIs
export const loginProvider = async (email, password) => {
    try {
        const response = await api.post('/users/login', { email, password });
        const { token, ...provider } = response.data;
        await AsyncStorage.setItem('providerToken', token);
        await AsyncStorage.setItem('providerInfo', JSON.stringify(provider));
        return { success: true, token, provider };
    } catch (error) {
        return { success: false, message: error.response?.data?.message || error.message || 'Login failed' };
    }
};

export const logoutProvider = async () => {
    await AsyncStorage.removeItem('providerToken');
    await AsyncStorage.removeItem('providerInfo');
};

// Profile APIs
export const getProviderProfile = async () => {
    try {
        const response = await api.get('/provider/profile');
        return { success: true, profile: response.data };
    } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Failed to fetch profile' };
    }
};

export const createProviderProfile = async (profileData) => {
    try {
        const response = await api.post('/provider/profile', profileData);
        return { success: true, profile: response.data };
    } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Failed to create profile' };
    }
};

export const updateProviderProfile = async (profileData) => {
    try {
        const response = await api.put('/provider/profile', profileData);
        return { success: true, profile: response.data };
    } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Failed to update profile' };
    }
};

export const deleteProviderProfile = async () => {
    try {
        await api.delete('/provider/profile');
        await logoutProvider();
        return { success: true };
    } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Failed to delete profile' };
    }
};

// Service APIs
export const getServices = async () => {
    try {
        const response = await api.get('/services');
        return { success: true, services: response.data };
    } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Failed to fetch services' };
    }
};

export const createService = async (serviceData) => {
    try {
        const response = await api.post('/services', serviceData);
        return { success: true, service: response.data };
    } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Failed to create service' };
    }
};

const filterCentersForUser = (centers, userId) => {
    if (!userId || !Array.isArray(centers)) return [];
    const uid = String(userId);
    return centers.filter((c) => {
        const pid = c.providerId?._id ?? c.providerId;
        return pid != null && String(pid) === uid;
    });
};

export const getMyCenters = async () => {
    try {
        const response = await api.get('/centers/owned');
        return { success: true, centers: Array.isArray(response.data) ? response.data : [] };
    } catch (error) {
        try {
            const infoRaw = await AsyncStorage.getItem('userInfo');
            const providerRaw = await AsyncStorage.getItem('providerInfo');
            const userInfo = infoRaw ? JSON.parse(infoRaw) : providerRaw ? JSON.parse(providerRaw) : null;
            const userId = userInfo?._id ?? userInfo?.id;
            if (userId) {
                const allRes = await api.get('/centers');
                const all = Array.isArray(allRes.data) ? allRes.data : [];
                return { success: true, centers: filterCentersForUser(all, userId) };
            }
        } catch {
            /* fall through */
        }

        const msg =
            error.response?.data?.message ||
            (typeof error.response?.data === 'string' ? error.response.data : null) ||
            error.message ||
            'Failed to fetch your centers';

        return {
            success: false,
            message: msg,
            centers: [],
        };
    }
};

export const getCenterById = async (id) => {
    try {
        const response = await api.get(`/centers/${id}`);
        return { success: true, center: response.data };
    } catch (error) {
        return {
            success: false,
            center: null,
            message:
                error.response?.data?.message ||
                error.response?.data ||
                error.message ||
                'Failed to load center',
        };
    }
};

export const createCenter = async (centerData) => {
    try {
        const response = await api.post('/centers', centerData);
        return { success: true, center: response.data };
    } catch (error) {
        return {
            success: false,
            message:
                error.response?.data?.message ||
                error.response?.data ||
                error.message ||
                'Failed to create center',
        };
    }
};

export const updateCenter = async (id, centerData) => {
    try {
        const response = await api.put(`/centers/${id}`, centerData);
        return { success: true, center: response.data };
    } catch (error) {
        return {
            success: false,
            message:
                error.response?.data?.message ||
                error.response?.data ||
                error.message ||
                'Failed to update center',
        };
    }
};

export const deleteCenter = async (id) => {
    try {
        await api.delete(`/centers/${id}`);
        return { success: true };
    } catch (error) {
        return {
            success: false,
            message:
                error.response?.data?.message ||
                error.response?.data ||
                error.message ||
                'Failed to delete center',
        };
    }
};

export const payForCenterRegistration = async (paymentData) => {
    try {
        const response = await api.post('/payments', paymentData);
        return { success: true, payment: response.data };
    } catch (error) {
        return {
            success: false,
            message:
                error.response?.data?.message ||
                error.response?.data ||
                error.message ||
                'Failed to process payment',
        };
    }
};

export const updateService = async (id, serviceData) => {
    try {
        const response = await api.put(`/services/${id}`, serviceData);
        return { success: true, service: response.data };
    } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Failed to update service' };
    }
};

export const deleteService = async (id) => {
    try {
        await api.delete(`/services/${id}`);
        return { success: true };
    } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Failed to delete service' };
    }
};

// Availability APIs
export const getAvailability = async () => {
    try {
        const response = await api.get('/availability');
        return { success: true, availability: response.data };
    } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Failed to fetch availability' };
    }
};

export const createAvailability = async (availabilityData) => {
    try {
        const response = await api.post('/availability', availabilityData);
        return { success: true, availability: response.data };
    } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Failed to create availability' };
    }
};

export const updateAvailability = async (id, availabilityData) => {
    try {
        const response = await api.put(`/availability/${id}`, availabilityData);
        return { success: true, availability: response.data };
    } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Failed to update availability' };
    }
};

export const deleteAvailability = async (id) => {
    try {
        await api.delete(`/availability/${id}`);
        return { success: true };
    } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Failed to delete availability' };
    }
};

// Appointment APIs
export const getProviderAppointments = async () => {
    try {
        const response = await api.get('/appointments/provider');
        return { success: true, appointments: response.data };
    } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Failed to fetch appointments' };
    }
};

export const updateAppointmentStatus = async (id, status) => {
    try {
        const response = await api.put(`/appointments/${id}/status`, { status });
        return { success: true, appointment: response.data };
    } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Failed to update appointment' };
    }
};

export const deleteAppointment = async (id) => {
    try {
        await api.delete(`/appointments/${id}`);
        return { success: true };
    } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Failed to delete appointment' };
    }
};

// Review APIs
export const getProviderReviews = async () => {
    try {
        const response = await api.get('/reviews/provider');
        return { success: true, reviews: response.data };
    } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Failed to fetch reviews' };
    }
};