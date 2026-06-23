import { useState } from "react";
import axios from "axios";
import "./ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post(
        "http://localhost:3000/inventory/forgot-password",
        { email }
      );

      alert("Password reset link sent to your email");
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Failed to send reset link"
      );
    }
  };

  return (
    <div className="forgot-container">
      <div className="forgot-card">

        <div className="email-icon">
          📧
        </div>

        <h1>Forgot Password?</h1>

        <p className="subtitle">
          Enter your email address and we'll send you a password reset link.
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button type="submit">
            Send Reset Link
          </button>
        </form>

      </div>
    </div>
  );
}

export default ForgotPassword;