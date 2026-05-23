import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createAdmin } from './api'; // Import the API function to create an admin
import "./RegisterAdmin.css"; // Optional: Create a CSS file for styling

const RegisterAdmin = () => {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [fullName, setFullName] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [contact, setContact] = useState(""); // New state for contact
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");
    
        const generateHouseNumber = () => {
            return Math.floor(100 + Math.random() * 999); // e.g. H12345
        };
        

        // Validate form fields
        if (!username || !email || !fullName || !password || !confirmPassword || !contact) {
            setError("Please fill out all fields.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setIsLoading(true);

        try {
            const adminData = { 
                username, 
                email, 
                full_name: fullName,
                password,
                contact,
                house_number: generateHouseNumber(),
            };
            await createAdmin(adminData);
            alert("Admin created successfully!");
            navigate("/login"); // Redirect to login after successful registration
        } catch (error) {
            console.error("Registration error:", error);
            // Display the specific error message from the API response if available
            if (error.response && error.response.data && error.response.data.error) {
                setError(error.response.data.error);
            } else {
                setError("Failed to create admin. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="register-container">
            <h1>Register as Admin</h1>
            {error && <div className="error-message">{error}</div>}
            <form onSubmit={handleRegister} className="register-form">
                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                />
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <input
                    type="text"
                    placeholder="Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                />
                <input
                    type="text"
                    placeholder="Contact"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <input
                    type="password"
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                />
                <button type="submit" disabled={isLoading}>
                    {isLoading ? "Creating..." : "Register"}
                </button>
            </form>
            <button onClick={() => navigate("/login")} className="cancel-button">
                Cancel
            </button>
        </div>
    );
};

export default RegisterAdmin;