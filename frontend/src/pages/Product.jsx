import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Products.css";
import AddProduct from "./AddProduct";
import {
  MoreHorizontal,
  Pencil,
  Trash2,
  Loader2,
  CheckCircle2,
  X,
} from "lucide-react";

function Products() {
  const [products, setProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [loading, setLoading] = useState(true);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [updating, setUpdating] = useState(false);

  const [deleteProduct, setDeleteProduct] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [openActionId, setOpenActionId] = useState(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);


  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/");
        return;
      }

      const response = await axios.get(
        "http://localhost:3000/inventory/get-products",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setProducts(response.data.products || []);
    } catch (error) {
      console.error("Fetch Products Error:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/");
      }
    } finally {
      setLoading(false);
    }
  };

  const confirmLogout = () => {
  localStorage.removeItem("token");
  setShowLogoutModal(false);
  navigate("/");
};

const [toast, setToast] = useState({
  show: false,
  message: "",
  type: "success",
});
  const openEditModal = (product) => {
    setEditingProduct({ ...product });
    setShowEditModal(true);
    setOpenActionId(null);
  };

  const showToast = (message, type = "success") => {
  setToast({
    show: true,
    message,
    type,
  });

  setTimeout(() => {
    setToast((currentToast) => ({
      ...currentToast,
      show: false,
    }));
  }, 3000);
};
  const handleUpdate = async () => {
    if (!editingProduct) return;

    try {
      setUpdating(true);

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
setEditingProduct(null);
await fetchProducts();
showToast("Product updated successfully!");
    } catch (error) {
      console.error("Update Error:", error);
      alert("Failed to update product");
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteProduct) return;

    try {
      setDeleting(true);

      const token = localStorage.getItem("token");

      await axios.delete(
        `http://localhost:3000/inventory/delete/${deleteProduct.pro_id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setDeleteProduct(null);
await fetchProducts();
showToast("Product deleted successfully!");
    } catch (error) {
      console.error("Delete Error:", error);
      alert("Failed to delete product. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  const filteredProducts = products.filter((product) => {
    const productName = product.name?.toLowerCase() || "";
    const brandName = product.brand?.toLowerCase() || "";
    const query = searchTerm.toLowerCase();

    return productName.includes(query) || brandName.includes(query);
  });

  const formatCurrency = (value) => {
    const amount = Number(value || 0);

    if (amount >= 10000000) return `${(amount / 10000000).toFixed(2)} Cr`;
    if (amount >= 100000) return `${(amount / 100000).toFixed(2)} Lakh`;
    if (amount >= 1000) return `${(amount / 1000).toFixed(2)} K`;

    return amount.toLocaleString("en-IN");
  };

  const totalProducts = products.length;
  const inStock = products.filter((product) => Number(product.stock) > 10).length;
  const lowStock = products.filter(
    (product) =>
      Number(product.stock) > 0 && Number(product.stock) <= 10
  ).length;
  const outOfStock = products.filter(
    (product) => Number(product.stock) === 0
  ).length;

  const inventoryValue = products.reduce(
    (sum, product) =>
      sum + Number(product.price || 0) * Number(product.stock || 0),
    0
  );

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
        <p>Loading your products...</p>
      </div>
    );
  }

  return (
    <div className="products-page">
      <nav className="navbar">
        <div
          className="products-brand"
          onClick={() => navigate("/profile")}
        >
          <img
            src="/inventorypro-logo.png"
            alt="InventoryPro"
            className="products-brand-logo"
          />
        </div>

        <ul className="nav-links">
          <li onClick={() => navigate("/profile")}>
            <span className="nav-icon">📊</span>
            Dashboard
          </li>

          <li onClick={() => setShowAddProduct(true)}>
            <span className="nav-icon">➕</span>
            Add Product
          </li>

          <li className="active" onClick={() => navigate("/products")}>
            <span className="nav-icon">📋</span>
            My Products
          </li>

          <li onClick={() => navigate("/account")}>
            <span className="nav-icon">👤</span>
            Profile
          </li>
          <li className="logout" onClick={() => setShowLogoutModal(true)}>
  <span className="nav-icon">🚪</span>
  Logout
</li>
        </ul>
      </nav>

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
              onChange={(event) => setSearchTerm(event.target.value)}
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
            <h2>₹{formatCurrency(inventoryValue)}</h2>
            <div className="stat-icon">💰</div>
          </div>
          <p>Inventory Value</p>
        </div>
      </div>

      <div className="products-grid">
        {products.length > 0 ? (
          filteredProducts.length > 0 ? (
            filteredProducts.map((product) => {
              const imageUrl = product.image
                ? `http://localhost:3000/uploads/${product.image}`
                : "https://placehold.co/600x400/eef0f7/8a8aa0?text=No+Image";

              const stockStatus =
                Number(product.stock) === 0
                  ? "out"
                  : Number(product.stock) <= 10
                  ? "low"
                  : "in";

              return (
                <div className="product-card" key={product.pro_id}>
                  <span className={`stock-badge ${stockStatus}`}>
                    {stockStatus === "out"
                      ? "Out of Stock"
                      : stockStatus === "low"
                      ? "Low Stock"
                      : "In Stock"}
                  </span>

                  <div className="product-image-wrapper">
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="product-image"
                      onClick={() => setSelectedImage(imageUrl)}
                      onError={(event) => {
                        event.currentTarget.src =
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
                      ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </div>

                    <div className="product-meta">
                      <div className="product-rating">
                        <span className="stars">★</span>
                        {product.review || "0.0"}
                      </div>

                      <div className="product-stock-info">
                        📦 Stock: {product.stock}
                      </div>
                    </div>

                    <div className="product-actions product-actions-shadcn">
                      <div className="product-action-menu">
                        <button
                          type="button"
                          className="product-more-btn"
                          onClick={() =>
                            setOpenActionId(
                              openActionId === product.pro_id
                                ? null
                                : product.pro_id
                            )
                          }
                          aria-label={`Actions for ${product.name}`}
                        >
                          <MoreHorizontal size={20} />
                        </button>

                        {openActionId === product.pro_id && (
                          <div className="product-action-dropdown">
                            <button
                              type="button"
                              className="action-item edit-action"
                              onClick={() => openEditModal(product)}
                            >
                              <Pencil size={16} />
                              Edit Product
                            </button>

                            <button
                              type="button"
                              className="action-item delete-action"
                              onClick={() => {
                                setDeleteProduct(product);
                                setOpenActionId(null);
                              }}
                            >
                              <Trash2 size={16} />
                              Delete Product
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <h2>No Products Found</h2>
              <p>We couldn't find any products matching "{searchTerm}"</p>
              <button onClick={() => setSearchTerm("")}>Clear Search</button>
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

      {showAddProduct && (
        <div
          className="modal-overlay"
          onClick={() => setShowAddProduct(false)}
        >
          <div
            className="modal-content"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="close-modal"
              onClick={() => setShowAddProduct(false)}
            >
              ✕
            </button>

            <AddProduct
              onSuccess={async () => {
  setShowAddProduct(false);
  await fetchProducts();
  showToast("Product added successfully!");
}}
            />
          </div>
        </div>
      )}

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
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}

      {showEditModal && editingProduct && (
        <div
          className="modal-overlay"
          onClick={() => !updating && setShowEditModal(false)}
        >
          <div
            className="modal-content edit-product-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="edit-modal-header">
              <div>
                <h2>Edit Product</h2>
                <p>Update your product details below.</p>
              </div>

              <button
                className="close-modal"
                disabled={updating}
                onClick={() => setShowEditModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="edit-form-grid">
              <div className="edit-field full-width">
                <label>Product Name</label>
                <input
                  type="text"
                  value={editingProduct.name || ""}
                  placeholder="Enter product name"
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      name: event.target.value,
                    })
                  }
                />
              </div>

              <div className="edit-field">
                <label>Price</label>
                <input
                  type="number"
                  min="0"
                  value={editingProduct.price || ""}
                  placeholder="Enter price"
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      price: event.target.value,
                    })
                  }
                />
              </div>

              <div className="edit-field">
                <label>Stock Quantity</label>
                <input
                  type="number"
                  min="0"
                  value={editingProduct.stock || ""}
                  placeholder="Enter stock"
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      stock: event.target.value,
                    })
                  }
                />
              </div>

              <div className="edit-field full-width">
                <label>Rating</label>
                <input
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={editingProduct.review || ""}
                  placeholder="Enter rating (0 to 5)"
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      review: event.target.value,
                    })
                  }
                />
              </div>

              <div className="edit-field full-width">
                <label>Description</label>
                <textarea
                  rows="4"
                  value={editingProduct.description || ""}
                  placeholder="Write a short product description"
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      description: event.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="edit-actions">
              <button
                className="btn-cancel"
                disabled={updating}
                onClick={() => setShowEditModal(false)}
              >
                Cancel
              </button>

              <button
                className="btn-save"
                disabled={updating}
                onClick={handleUpdate}
              >
                {updating ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteProduct && (
        <div
          className="delete-modal-overlay"
          onClick={() => !deleting && setDeleteProduct(null)}
        >
          <div
            className="delete-confirm-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="delete-icon-wrap">
              <Trash2 size={24} />
            </div>

            <h2>Delete product?</h2>

            <p>
              Are you sure you want to delete{" "}
              <strong>{deleteProduct.name}</strong>? This action cannot be
              undone.
            </p>

            <div className="delete-confirm-actions">
              <button
                type="button"
                className="delete-cancel-btn"
                disabled={deleting}
                onClick={() => setDeleteProduct(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="delete-confirm-btn"
                disabled={deleting}
                onClick={handleDelete}
              >
                {deleting ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={17} />
                    Delete Product
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
        
      )}
      {showLogoutModal && (
  <div
    className="delete-modal-overlay"
    onClick={() => setShowLogoutModal(false)}
  >
    <div
      className="logout-confirm-modal"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="logout-icon-wrap">
        🚪
      </div>

      <h2>Logout from InventoryPro?</h2>

      <p>
        You will need to log in again to access your inventory dashboard.
      </p>

      <div className="delete-confirm-actions">
        <button
          type="button"
          className="delete-cancel-btn"
          onClick={() => setShowLogoutModal(false)}
        >
          Stay Logged In
        </button>

        <button
          type="button"
          className="logout-confirm-btn"
          onClick={confirmLogout}
        >
          Logout
        </button>
      </div>
    </div>
  </div>
)}
{toast.show && (
  <div className={`app-toast ${toast.type}`}>
    <div className="toast-icon">
      <CheckCircle2 size={22} />
    </div>

    <div className="toast-content">
      <strong>Success</strong>
      <p>{toast.message}</p>
    </div>

    <button
      type="button"
      className="toast-close-btn"
      onClick={() =>
        setToast((currentToast) => ({
          ...currentToast,
          show: false,
        }))
      }
      aria-label="Close notification"
    >
      <X size={18} />
    </button>
  </div>
)}
    </div>
  );
}

export default Products;