import React, { useState, useEffect } from "react";
import "./Login.css";
import { FiUser , FiLock, FiEye, FiEyeOff, FiLoader, FiSun, FiMoon } from "react-icons/fi";
import { useNavigate } from 'react-router-dom';
import { login } from './api';

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [darkMode, setDarkMode] = useState(false);
    const navigate = useNavigate();

    // Toggle dark mode
    const toggleDarkMode = () => {
        setDarkMode(prevMode => !prevMode);
        localStorage.setItem("darkMode", !darkMode);
    };

    // Load dark mode preference from local storage
    useEffect(() => {
        const savedDarkMode = localStorage.getItem("darkMode") === "true";
        setDarkMode(savedDarkMode);
    }, []);

    // Toggle password visibility
    const togglePasswordVisibility = () => {
        setShowPassword(prevShow => !prevShow);
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");

        if (!email || !password) {
            setError("Please fill out all fields.");
            return;
        }

        setIsLoading(true);

        try {
            const credentials = { email, password };
            console.log("Sending login request with:", credentials); // Debugging: Log the credentials
            const response = await login(credentials);
            console.log("Login response:", response); // Debugging: Log the response

            // Store the token in localStorage
            localStorage.setItem("access_token", response.access_token);
            console.log("Token stored in localStorage:", response.access_token); // Log the token

            // Navigate to the dashboard
            navigate("/dashboard");
        } catch (error) {
            console.error("Login error:", error.response?.data || error.message);
            setError(error.response?.data?.error || "Invalid email or password.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={`login-container ${darkMode ? "dark" : ""}`}>
            <div className="login-box">
                {/* Dark Mode Toggle */}
                <button className="dark-mode-toggle" onClick={toggleDarkMode}>
                    {darkMode ? <FiSun /> : <FiMoon />}
                </button>

                <div className="login-header">
                    <h1>Welcome Back!</h1>
                    <p>Sign in to manage the water billing system.</p>
                </div>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleLogin} className="login-form">
                    <div className="input-group">
                        <FiUser  className="input-icon" />
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <FiLock className="input-icon" />
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                        <div className="password-toggle" onClick={togglePasswordVisibility}>
                            {showPassword ? <FiEyeOff /> : <FiEye />}
                        </div>
                    </div>

                    <button type="submit" className="login-button" disabled={isLoading}>
                        {isLoading ? <FiLoader className="loading-spinner" /> : "Login"}
                    </button>
                </form>

                <div className="login-footer">
                    <p>
                        <a href="/register-admin" className="register-link">Register as Admin</a>
                    </p>
                    <p><a href="/forgot-password">Forgot password?</a></p>
                </div>
            </div>
        </div>
    );
};

export default Login;