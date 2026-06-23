import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./ResetPassword.css";

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password_hash, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.patch(
        `http://localhost:3000/inventory/reset-password/${token}`,
        { password_hash }
      );

      alert("Password updated successfully");
      navigate("/");
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Failed to reset password"
      );
    }
  };

  return (
    <div className="reset-container">
      <div className="reset-card">

        <div className="lock-icon">
          🔐
        </div>

        <h1>Reset Password</h1>

        <p className="subtitle">
          Create a strong password for your account
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            placeholder="Enter New Password"
            value={password_hash}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">
            Update Password
          </button>
        </form>

      </div>
    </div>
  );
}

export default ResetPassword;