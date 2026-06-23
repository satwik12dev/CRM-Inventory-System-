import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "./Signup.css"

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password_hash, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showOtpField, setShowOtpField] = useState(false);

  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        "http://localhost:3000/inventory/send-otp",
        {
          name,
          email,
          password_hash,
        }
      );

      alert(res.data.message);
      setShowOtpField(true);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to send OTP");
    }
  };

  const handleVerifyOtp = async () => {
    try {
      const res = await axios.post(
        "http://localhost:3000/inventory/verify-otp",
        {
          email,
          otp,
        }
      );

      alert(res.data.message);
      navigate("/");
    } catch (error) {
      alert(error.response?.data?.message || "Invalid OTP");
    }
  };

  return (
  <div className="signup-container">
    <div className="signup-card">

      <div className="signup-icon">
        {showOtpField ? "🔐" : "🚀"}
      </div>

      <h1>
        {showOtpField ? "Verify Email" : "Create Account"}
      </h1>

      <p className="subtitle">
        {showOtpField
          ? "Enter the OTP sent to your email"
          : "Start your journey with us"}
      </p>

      <form onSubmit={handleSignup}>
        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={showOtpField}
          required
        />

        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={showOtpField}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password_hash}
          onChange={(e) => setPassword(e.target.value)}
          disabled={showOtpField}
          required
        />

        {!showOtpField ? (
          <button type="submit">
            Send OTP
          </button>
        ) : (
          <>
            <input
              type="text"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
            />

            <button
              type="button"
              onClick={handleVerifyOtp}
            >
              Verify OTP
            </button>
          </>
        )}
      </form>

      <p className="login-link">
        Already have an account?
        <Link to="/"> Login</Link>
      </p>

    </div>
  </div>
);
}

export default Signup;