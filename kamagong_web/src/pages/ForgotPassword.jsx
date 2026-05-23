import React from "react";
import { useNavigate } from "react-router-dom";
import "./ForgotPassword.css";

const ForgotPassword = () => {
    const navigate = useNavigate();

    return (
        <div className="forgot-password-container">
            <h1>Forgot Password</h1>
            <p>This feature is not yet developed. Please check back later.</p>
            <button onClick={() => navigate("/login")} className="cancel-button">
                Back to Login
            </button>
        </div>
    );
};

export default ForgotPassword;