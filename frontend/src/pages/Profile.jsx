import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Profile.css";
import AddProduct from "./AddProduct";
import { useRef } from "react";
 

function Profile() {
const [user, setUser] = useState(null);
const navigate = useNavigate();
const [products, setProducts] = useState([]);
const [showAddProduct, setShowAddProduct] = useState(false);
const [activities, setActivities] = useState([]);
const [showStockAlert, setShowStockAlert] = useState(true);

const emailTriggered = useRef(false);

useEffect(() => {
  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/");
        return;
      }

      const profileRes = await axios.get(
        "http://localhost:3000/inventory/user_profile",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const productRes = await axios.get(
        "http://localhost:3000/inventory/get-products",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUser(profileRes.data);
      setProducts(productRes.data.products);

    const activityRes = await axios.get(
  "http://localhost:3000/inventory/activity",
  {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
);

setActivities(activityRes.data.activities);
    const criticalProducts = productRes.data.products.filter(
  (p) => Number(p.stock) <= 5
);

if (
  criticalProducts.length > 0 &&
  !emailTriggered.current
) {
  emailTriggered.current = true;

  try {
    await axios.post(
      "http://localhost:3000/inventory/send-low-stock-alert",
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  } catch (err) {
    console.log(err);
  }
}

    } catch (error) {
      console.error(error);
      navigate("/");
      
    }
  };
 

  fetchData();
}, [navigate]);



const handleLogout = async () => {
try {
const token = localStorage.getItem("token");

  await axios.post(
    "http://localhost:3000/inventory/logout",
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
} catch (err) {
  console.log(err);
}

localStorage.removeItem("token");
navigate("/");

};
const totalProducts = products.length;

const inStock = products.filter(
  (p) => Number(p.stock) > 10
).length;

const lowStock = products.filter(
  (p) => Number(p.stock) > 0 &&
         Number(p.stock) <= 10
).length;

const outOfStock = products.filter(
  (p) => Number(p.stock) === 0
).length;

const inventoryValue = products.reduce(
  (sum, p) =>
    sum +
    Number(p.price) * Number(p.stock),
  0
);

const criticalStockProducts = products.filter(
  (product) => Number(product.stock) <= 5
);
const formatCurrency = (value) => {
  if (value >= 10000000) {
    return `${(value / 10000000).toFixed(2)} Cr`;
  }

  if (value >= 100000) {
    return `${(value / 100000).toFixed(2)} Lakh`;
  }

  if (value >= 1000) {
    return `${(value / 1000).toFixed(2)} K`;
  }

  return value.toLocaleString("en-IN");
};



if (!user) return <h2>Loading...</h2>;

return (
  <div className="dashboard">
    {showStockAlert && criticalStockProducts.length > 0 && (
  <div className="stock-popup">
    <button
      className="close-stock-popup"
      onClick={() => setShowStockAlert(false)}
    >
      ✕
    </button>

    <h4>⚠️ Low Stock Alert</h4>

    {criticalStockProducts.map((product) => (
      <div
        key={product.pro_id}
        className="stock-popup-item"
        onClick={() => navigate("/products")}
        style={{ cursor: "pointer" }}
      >
        <strong>{product.name}</strong>
        <span>{product.stock} left</span>
      </div>
    ))}
  </div>
)}
    {/* Sidebar */}
    {/* Sidebar */}

<aside className="sidebar">
  <div className="brand">
    <div className="sidebar-brand">
  <img
    src="/inventorypro-logo.png"
    alt="InventoryPro Logo"
    className="sidebar-logo"
  />
</div>

  </div>

  <p className="menu-label">Main Menu</p>

  <ul className="sidebar-menu">
    <li className="active" onClick={() => navigate("/profile")}>
      <span className="menu-icon">🏠</span>
      <span>Dashboard</span>
    </li>

<li onClick={() => setShowAddProduct(true)}>
  <span className="menu-icon">➕</span>
  <span>Add Product</span>
</li>

<li onClick={() => navigate("/products")}>
  <span className="menu-icon">📦</span>
  <span>My Products</span>
</li>

<li onClick={() => navigate("/account")}>
  <span className="menu-icon">👤</span>
  <span>Profile</span>
</li>

  </ul>

  <div className="sidebar-bottom">
    <div
      className="user-card"
      onClick={() => navigate("/account")}
      role="button"
      tabIndex={0}
    >
      <div className="small-avatar">
        {user?.name?.charAt(0).toUpperCase() || "U"}
      </div>

  <div className="user-info">
    <h4>{user?.name || "User"}</h4>
    <p>{user?.email || "user@example.com"}</p>
  </div>

  <span className="profile-arrow">›</span>
</div>

<button className="logout-btn" onClick={handleLogout}>
  <span>🚪</span>
  <span>Logout</span>
</button>

  </div>
</aside>


    {/* Main Content */}
    <div className="main-content">
      
      {/* Topbar */}
      <div className="topbar">

        <div className="header-user">
          <span className="notification">🔔</span>

          <div className="avatar-mini">
            {user.name.charAt(0).toUpperCase()}
          </div>

          <span>{user.name}</span>
        </div>
      </div>

      {/* Welcome Banner */}
      <div className="welcome-banner">

        <div className="welcome-left">
          <div className="avatar large">
            {user.name.charAt(0).toUpperCase()}
          </div>

          <div>
            <h1>Welcome Back, {user.name} 👋</h1>
            <p>{user.email}</p>
          </div>
        </div>

        <div className="banner-text">
          <h3>Stay organized. Stay ahead.</h3>
          <p>You're doing great!</p>
        </div>

      </div>

      {/* Stats Cards */}
      <div className="stats-grid">

  <div className="stat-card">
    <div className="stat-icon">💰</div>
    <h2>₹{formatCurrency(inventoryValue)}</h2>
    <p>Inventory Value</p>
  </div>

  <div className="stat-card">
    <div className="stat-icon">📦</div>
    <h2>{totalProducts}</h2>
    <p>Total Products</p>
  </div>

  <div className="stat-card">
    <div className="stat-icon">🟢</div>
    <h2>{inStock}</h2>
    <p>In Stock</p>
  </div>

  <div className="stat-card">
    <div className="stat-icon">🟡</div>
    <h2>{lowStock}</h2>
    <p>Low Stock</p>
  </div>

  <div className="stat-card">
    <div className="stat-icon">🔴</div>
    <h2>{outOfStock}</h2>
    <p>Out Of Stock</p>
  </div>

</div>

      {/* Quick Actions + Activity */}
      <div className="content-row">

        <div className="quick-actions-container">
          <h2>Quick Actions</h2>

          <div className="quick-actions">

            <div
              className="action-card"
              onClick={() => setShowAddProduct(true)}
            >
              <div className="action-icon">➕</div>
              <h3>Add Product</h3>
              <p>Create new inventory item</p>
            </div>

            <div
              className="action-card"
              onClick={() => navigate("/products")}
            >
              <div className="action-icon">📦</div>
              <h3>My Products</h3>
              <p>Manage inventory</p>
            </div>

            <div
              className="action-card"
              onClick={() => navigate("/account")}
            >
              <div className="action-icon">👤</div>
              <h3>Profile</h3>
              <p>Manage account</p>
            </div>

          </div>
        </div>

        <div className="activity-card">
  <h2>Recent Activity</h2>

  <div className="activity-list">
    {activities.length > 0 ? (
      activities.map((activity) => (
        <div
          className="activity-item"
          key={activity.activity_id}
        >
          {activity.action === "PRODUCT_ADDED" && "➕"}
          {activity.action === "PRODUCT_UPDATED" && "♻️"}
          {activity.action === "PRODUCT_DELETED" && "❌"}

          {activity.product_name}

          <small>
            {new Date(activity.created_at).toLocaleString()}
          </small>
        </div>
      ))
    ) : (
      <div className="activity-item">
        No recent activity
      </div>
    )}
  </div>
</div>
      </div>

      {/* Recent Products */}
      <div className="table-section">
        <div className="table-header">
          <h2>Recent Products</h2>
        </div>

        <table>
          <thead>
  <tr>
    <th>Product</th>
    <th>Price</th>
    <th>Stock</th>
    <th>Status</th>
  </tr>
</thead>

          <tbody>
  {products.length === 0 ? (
    <tr>
      <td colSpan="5">No Products Found</td>
    </tr>
  ) : (
    products.slice(0, 5).map((product) => (
      <tr key={product.pro_id}>
        <td>
  <div className="product-info">
    <img
      src={`http://localhost:3000/uploads/${product.image}`}
      alt={product.name}
      className="product-img"
      onError={(e) => {
        e.target.style.display = "none";
      }}
    />

    <span>{product.name}</span>
  </div>
</td>

        <td>₹{product.price}</td>

        <td>{product.stock}</td>
        <td>
  <span
    className={
      Number(product.stock) === 0
        ? "status out-stock"
        : Number(product.stock) <= 10
        ? "status low-stock"
        : "status in-stock"
    }
  >
    {Number(product.stock) === 0
      ? "Out Of Stock"
      : Number(product.stock) <= 10
      ? "Low Stock"
      : "In Stock"}
  </span>
</td>
      </tr>
    ))
  )}
</tbody>
        </table>
      </div>
    {showAddProduct && (
  <div
    className="modal-overlay"
    onClick={() => setShowAddProduct(false)}
  >
    <div
      className="modal-content"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        className="close-modal"
        onClick={() => setShowAddProduct(false)}
      >
        ✕
      </button>

      <AddProduct
        onSuccess={() => {
          setShowAddProduct(false);
          window.location.reload();
        }}
      />
    </div>
  </div>
)}
    </div>
  </div>
);
}

export default Profile;
