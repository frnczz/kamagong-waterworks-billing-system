import axios from 'axios';

// Base URL for your Django backend
const baseURL = 'http://127.0.0.1:8000/api/';

// Create an Axios instance
const api = axios.create({
    baseURL: baseURL, 
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to include the token in headers
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('access_token'); // Adjust based on where you store the token
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// Login function
export const login = async (credentials) => {
    try {
        const response = await api.post('login/', {
            email: credentials.email, 
            password: credentials.password,
        });
        return response.data;
    } catch (error) {
        console.error("Error logging in:", error.response?.data || error.message);
        throw error;
    }
};

// Fetch user data with token expiration handling
export const fetchUser = async () => {
    try {
        const response = await api.get('user/data/'); // Replace with your actual endpoint
        return response.data; // Return the user data
    } catch (error) {
        if (error.response?.status === 401) {
            console.error('Token expired. Redirecting to login...');
            // Handle token expiration (you can throw an error or return a specific value)
            throw new Error('Token expired');
        } else {
            console.error('Error fetching user data:', error.response?.data || error.message);
            throw error; // Rethrow the error for further handling
        }
    }
};

// Fetch all customers
export const getCustomers = async () => {
    try {
        const response = await api.get('customers/');
        return response.data;
    } catch (error) {
        console.error("Error fetching customers:", error.response?.data || error.message);
        throw error;
    }
};

// Fetch all bills
export const getBills = async () => {
    try {
        const response = await api.get('bills/');
        return response.data;
    } catch (error) {
        console.error("Error fetching bills:", error.response?.data || error.message);
        throw error;
    }
};

// Fetch all payments
export const getPayments = async () => {
    try {
        const response = await api.get('payments/');
        return response.data;
    } catch (error) {
        console.error("Error fetching payments:", error.response?.data || error.message);
        throw error;
    }
};

// Add a new customer
export const addCustomer = async (customerData) => {
    try {
        const response = await api.post('customers/', customerData);
        return response.data;
    } catch (error) {
        console.error("Error adding customer:", error.response?.data || error.message);
        throw error;
    }
};

// Add a new bill
export const addBill = async (billData) => {
    try {
        const response = await api.post('bills/', billData);
        return response.data;
    } catch (error) {
        console.error("Error adding bill:", error.response?.data || error.message);
        throw error;
    }
};

// Update an existing bill
export const updateBill = async (billId, billData) => {
    try {
        const response = await api.put(`bills/${billId}/`, billData);
        return response.data;
    } catch (error) {
        console.error("Error updating bill:", error.response?.data || error.message);
        throw error;
    }
};

// Delete a bill
export const deleteBill = async (billId) => {
    try {
        const response = await api.delete(`bills/${billId}/`);
        return response.data; // Return the response data if needed
    } catch (error) {
        console.error("Error deleting bill:", error.response?.data || error.message);
        throw error;
    }
};

// Update an existing customer
export const updateCustomer = async (customerData) => {
    try {
        const response = await api.put(`customers/${customerData.accountnumber}/`, customerData);
        return response.data;
    } catch (error) {
        console.error("Error updating customer:", error.response?.data || error.message);
        throw error;
    }
};

// Delete a customer
export const deleteCustomer = async (accountnumber, token) => {
    try {
        const response = await api.delete(`customers/${accountnumber}/`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error) {
        console.error("Error deleting customer:", error.response?.data || error.message);
        throw error;
    }
};

// Export the Axios instance as the default export
export default api;

export const createAdmin = async (adminData) => {
    try {
        const response = await api.post('register/', adminData); // Adjust the URL as needed
        return response.data; // Return the response data
    } catch (error) {
        // Log the error with more context
        console.error("Error creating admin:", error.response?.data || error.message);
        // Optionally, you can throw a custom error or reformat the error message
        throw error; // Rethrow the error for further handling
    }
};
