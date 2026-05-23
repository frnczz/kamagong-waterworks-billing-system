import axios from 'axios';

// Login function to get access and refresh tokens
const login = async (username, password) => {
    try {
        // Send POST request to your Django backend
        const response = await axios.post('http://127.0.0.1:8000/api/token/', {
            username: username,
            password: password,
        });

        // Extract the access and refresh tokens from the response
        const { access, refresh } = response.data;

        // Store the tokens in localStorage (or sessionStorage)
        localStorage.setItem('access_token', access);
        localStorage.setItem('refresh_token', refresh);

        console.log('Logged in successfully');
    } catch (error) {
        console.error('Login error:', error);
        alert('Login failed. Please check your credentials.');
    }
};

// Logout function to clear tokens
const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    console.log('Logged out');
};

// Refresh token function
const refreshToken = async () => {
    const refresh = localStorage.getItem('refresh_token');

    try {
        const response = await axios.post('http://127.0.0.1:8000/api/token/refresh/', {
            refresh: refresh,
        });

        const { access } = response.data;
        localStorage.setItem('access_token', access);
        console.log('Access token refreshed');
    } catch (error) {
        console.error('Error refreshing token:', error);
    }
};

export { login, logout, refreshToken };
