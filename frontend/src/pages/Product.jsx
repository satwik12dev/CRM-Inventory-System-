import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Products.css";
import AddProduct from "./AddProduct";

function Products() {
  const [products, setProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);


  const navigate = useNavigate();
  useEffect(() => {
    fetchProducts();
  }, []);

  const openEditModal = (product) => {
    setEditingProduct(product);
    setShowEditModal(true);
  };

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/");
        return;
      }

      const res = await axios.get(
        "http://localhost:3000/inventory/get-products",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setProducts(res.data.products);
      setLoading(false);
    } catch (error) {
      console.error("Fetch Products Error:", error);
      setLoading(false);
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/");
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const handleDelete = async (pro_id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `http://localhost:3000/inventory/delete/${pro_id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      fetchProducts();
    } catch (error) {
      console.error("Delete Error:", error);
      alert("Failed to delete product. Please try again.");
    }
  };


  const handleUpdate = async () => {
  try {
    const token = localStorage.getItem("token");

    await axios.patch(
      `http://localhost:3000/inventory/update/${editingProduct.pro_id}`,
      {
        name: editingProduct.name,
        price: editingProduct.price,
        stock: editingProduct.stock,
        description: editingProduct.description,
        review: editingProduct.review,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setShowEditModal(false);
    fetchProducts();

    alert("Product updated successfully!");
  } catch (error) {
    console.error(error);
    alert("Failed to update product");
  }
};

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.brand && product.brand.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalProducts = products.length;
  const inStock = products.filter((p) => Number(p.stock) > 10).length;
  const lowStock = products.filter(
    (p) => Number(p.stock) > 0 && Number(p.stock) <= 10
  ).length;
  const outOfStock = products.filter((p) => Number(p.stock) === 0).length;
  const inventoryValue = products.reduce(
  (sum, product) =>
    sum +
    Number(product.price || 0) *
    Number(product.stock || 0),
  0
);
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your products...</p>
      </div>
    );
  }

  return (
    <div className="products-page">
      {/* ========== NAVBAR ========== */}
      <nav className="navbar">
        

        <ul className="nav-links">
          <li onClick={() => navigate("/profile")}>
            <span className="nav-icon">📊</span> Dashboard
          </li>

          {/* Add Product Dropdown */}
          <li onClick={() => setShowAddProduct(true)}>
  <span className="nav-icon">➕</span>
  Add Product
</li>

          <li className="active" onClick={() => navigate("/products")}>
            <span className="nav-icon">📋</span> My Products
          </li>

          <li onClick={() => navigate("/account")}>
            <span className="nav-icon">👤</span> Profile
          </li>

          <li className="logout" onClick={handleLogout}>
            <span className="nav-icon">🚪</span> Logout
          </li>
        </ul>
      </nav>

      {/* ========== HEADER ========== */}
      <div className="products-header">
        <div>
          <h1>My Products</h1>
          <p className="subtitle">Manage your inventory and stock</p>
        </div>

        <div className="toolbar">
          <div className="search-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="search-input"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                className="search-clear"
                onClick={() => setSearchTerm("")}
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ========== STATS GRID ========== */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-top">
            <h2>{totalProducts}</h2>
            <div className="stat-icon">📦</div>
          </div>
          <p>Total Products</p>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <h2>{inStock}</h2>
            <div className="stat-icon">✅</div>
          </div>
          <p>In Stock</p>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <h2>{lowStock}</h2>
            <div className="stat-icon">⚠️</div>
          </div>
          <p>Low Stock</p>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <h2>{outOfStock}</h2>
            <div className="stat-icon">❌</div>
          </div>
          <p>Out of Stock</p>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <h2>₹{inventoryValue.toLocaleString()}</h2>
            <div className="stat-icon">💰</div>
          </div>
          <p>Inventory Value</p>
        </div>
      </div>

      {/* ========== PRODUCTS GRID ========== */}
      <div className="products-grid">
        {products.length > 0 ? (
          filteredProducts.length > 0 ? (
            filteredProducts.map((product) => {
              const imageUrl = product.image
                ? `http://localhost:3000/uploads/${product.image}`
                : "https://placehold.co/600x400/eef0f7/8a8aa0?text=No+Image";

              return (
                <div className="product-card" key={product.pro_id}>
                  <span
                    className={`stock-badge ${
                      Number(product.stock) === 0
                        ? "out"
                        : Number(product.stock) <= 10
                        ? "low"
                        : "in"
                    }`}
                  >
                    {Number(product.stock) === 0
                      ? "Out of Stock"
                      : Number(product.stock) <= 10
                      ? "Low Stock"
                      : "In Stock"}
                  </span>

                  <div className="product-image-wrapper">
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="product-image"
                      onClick={() => setSelectedImage(imageUrl)}
                      onError={(e) => {
                        e.target.src =
                          "https://placehold.co/600x400/eef0f7/8a8aa0?text=No+Image";
                      }}
                    />
                  </div>

                  <div className="product-info">
                    <h3 className="product-name" title={product.name}>
                      {product.name}
                    </h3>

                    <div className="product-brand">
                      {product.brand || "General"}
                    </div>

                    <div className="product-price">
                      ₹{Number(product.price).toLocaleString()}
                    </div>

                    <div className="product-meta">
                      <div className="product-rating">
                        <span className="stars">★</span>{" "}
                        {product.review || "0.0"}
                      </div>
                      <div className="product-stock-info">
                        📦 Stock: {product.stock}
                      </div>
                    </div>

                    <div className="product-actions">
                      <button
                        className="btn-edit"
                        onClick={() => openEditModal(product)}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => handleDelete(product.pro_id)}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <h2>No Products Found</h2>
              <p>
                We couldn't find any products matching "{searchTerm}"
              </p>
              <button onClick={() => setSearchTerm("")}>
                Clear Search
              </button>
            </div>
          )
        ) : (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h2>No Products Yet</h2>
            <p>Add your first product to get started with inventory management.</p>
            <button onClick={() => setShowAddProduct(true)}>
              + Add Product
            </button>
          </div>
        )}
      </div>

      {/* ========== ADD PRODUCT MODAL ========== */}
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
                fetchProducts();
              }}
            />
          </div>
        </div>
      )}

      {/* ========== IMAGE MODAL ========== */}
      {selectedImage && (
        <div className="image-modal" onClick={() => setSelectedImage(null)}>
          <button
            className="close-btn"
            onClick={() => setSelectedImage(null)}
          >
            ✕
          </button>
          <img
            src={selectedImage}
            alt="Preview"
            className="full-image"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
      {showEditModal && editingProduct && (
        <div
          className="modal-overlay"
          onClick={() => setShowEditModal(false)}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Edit Product</h2>
            <input
              type="text"
              value={editingProduct.name}
                  onChange={(e) =>
                setEditingProduct({
                  ...editingProduct,
                  name: e.target.value,
                })
              }     
            />

            <input
              type="number"
                  value={editingProduct.price}
              onChange={(e) =>
                setEditingProduct({
                  ...editingProduct,
                  price: e.target.value,
                })
              }
            />

            <input
              type="number"
              value={editingProduct.review}
              onChange={(e) =>
                setEditingProduct({
                  ...editingProduct,
                        review: e.target.value,
                })
              }
            />
            <input
              type="number"
              value={editingProduct.stock}
              onChange={(e) =>
                setEditingProduct({
                  ...editingProduct,
                  stock: e.target.value,
                })
              }
            />

            <textarea
              value={editingProduct.description || ""}
              onChange={(e) =>
                setEditingProduct({
                      ...editingProduct,
                  description: e.target.value,
                })
              }
            />

            <div className="edit-actions">
              <button
              className="btn-cancel"
                onClick={() => setShowEditModal(false)}
              >
                Cancel
              </button>

              <button
                className="btn-save"
                    onClick={handleUpdate}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Products;