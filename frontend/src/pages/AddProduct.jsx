import { useState } from "react";
import axios from "axios";
import "./AppProduct.css";

function AddProduct({ onSuccess }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [stock, setStock] = useState("");
  const [review, setReview] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const formData = new FormData();
      formData.append("name", name);
      formData.append("price", price);
      formData.append("description", description);
      formData.append("stock", stock);
      formData.append("image", image);
      formData.append("review", review)

      await axios.post(
        "http://localhost:3000/inventory/add-products",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setName("");
      setPrice("");
      setDescription("");
      setStock("");
      setImage(null);
      setPreview(null);

      if (onSuccess) {
        onSuccess();
      }

      alert("✅ Product Added Successfully");
    } catch (error) {
      console.error(error);
      alert("❌ Failed to add product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-product-wrapper">
      <form className="product-form" onSubmit={handleSubmit}>
        <div className="form-header">
          <div className="header-icon">📦</div>

          <h1>Add Product</h1>

          <p>
            Fill in the details below to add a new product
          </p>
        </div>

        <input
          type="text"
          placeholder="📦 Product Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="💰 Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />

        <textarea
          placeholder="📝 Product Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="📊 Reviews"
          value={review}
          onChange={(e) => setReview(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="📊 Stock Quantity"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          required
        />

        <label htmlFor="image-upload" className="upload-area">
          {preview ? (
            <img
              src={preview}
              alt="preview"
              className="preview-image"
            />
          ) : (
            <>
              <div className="upload-circle">
                ☁️
              </div>

              <h3>Upload Product Image</h3>

              <p>
                Drag & Drop or Click to Browse
              </p>

              <span>
                JPG, PNG, WEBP (Max 5MB)
              </span>
            </>
          )}
        </label>

        <input
          id="image-upload"
          type="file"
          hidden
          accept="image/*"
          required
          onChange={(e) => {
            const file = e.target.files[0];

            if (file) {
              setImage(file);
              setPreview(
                URL.createObjectURL(file)
              );
            }
          }}
        />

        <button
          type="submit"
          className="submit-btn"
          disabled={loading}
        >
          {loading
            ? "Adding Product..."
            : "+ Add Product"}
        </button>
      </form>
    </div>
  );
}

export default AddProduct;