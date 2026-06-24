import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Account.css";

function Account() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await axios.get(
          "http://localhost:3000/inventory/user_profile",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setUser(res.data);
      } catch (error) {
        console.log(error);
        navigate("/");
      }
    };

    fetchProfile();
  }, [navigate]);

  if (!user) return <h2>Loading...</h2>;

  return (
    <div className="account-page">
      <div className="account-card">

        <div className="account-header">
          <div className="account-avatar">
            {user.name.charAt(0).toUpperCase()}
          </div>

          <div>
            <h2>{user.name}</h2>
            <p>{user.email}</p>
          </div>
        </div>

        <div className="account-info">

          <div className="info-box">
            <label>Full Name</label>
            <span>{user.name}</span>
          </div>

          <div className="info-box">
            <label>Email Address</label>
            <span>{user.email}</span>
          </div>

          <div className="info-box">
            <label>User ID</label>
            <span>{user.id}</span>
          </div>

          <div className="info-box">
            <label>Role</label>
            <span>{user.role || "Inventory Manager"}</span>
          </div>

        </div>

        <div className="account-actions">
          <button
            className="back-btn"
            onClick={() => navigate("/profile")}
          >
            Dashboard
          </button>

          <button
            className="products-btn"
            onClick={() => navigate("/products")}
          >
            My Products
          </button>
        </div>

      </div>
    </div>
  );
}

export default Account;