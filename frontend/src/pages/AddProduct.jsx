import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PackagePlus, UploadCloud, X, Loader2, Layers, Star, CheckCircle2, AlertCircle, ArrowLeft, Boxes } from "lucide-react";
import api from "../api/api";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Toast from "../components/Toast";

export function AddProduct() {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [stock, setStock] = useState("");
  const [review, setReview] = useState("4.5");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get("/inventory/user_profile");
        setUser(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchUser();
  }, []);

  const triggerToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "success" }), 3500);
  };

  const handleFileChange = (file) => {
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg("Image size exceeds 5MB limit");
        return;
      }
      setErrorMsg("");
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("name", name);
      formData.append("price", price);
      formData.append("description", description);
      formData.append("stock", stock);
      formData.append("review", review);
      if (image) {
        formData.append("image", image);
      }

      await api.post("/inventory/add-products", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      triggerToast("Product added successfully to inventory!");
      setTimeout(() => {
        navigate("/products");
      }, 1000);
    } catch (error) {
      console.error("Add product error:", error);
      setErrorMsg(error.response?.data?.message || "Failed to create product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <Toast toast={toast} onClose={() => setToast({ show: false, message: "", type: "success" })} />
      <Sidebar user={user} />

      <main className="flex-1 md:ml-64 p-4 md:p-8 max-w-5xl mx-auto w-full min-w-0">
        <Navbar
          title="Add New Product"
          subtitle="Create a new stock item record in your inventory catalog"
          user={user}
        />

        {/* Back Link */}
        <div className="mb-6">
          <button
            onClick={() => navigate("/products")}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-blue-600" />
            <span>Back to Products Catalog</span>
          </button>
        </div>

        {/* Form Card */}
        <div className="figma-card p-6 md:p-10 max-w-3xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-slate-100 pb-5 mb-8">
            <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center shadow-xs">
              <PackagePlus className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">Product Entry Details</h2>
              <p className="text-xs text-slate-500 font-medium">Fill in specifications to register item into inventory</p>
            </div>
          </div>

          {errorMsg && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-3 animate-in fade-in">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <div className="flex-1 font-bold">{errorMsg}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Upload Zone */}
            <div>
              <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                Product Image Upload
              </label>
              <div className="relative">
                {preview ? (
                  <div className="relative h-52 rounded-2xl overflow-hidden border border-slate-200 group">
                    <img src={preview} alt="Product preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <button
                        type="button"
                        onClick={() => {
                          setImage(null);
                          setPreview(null);
                        }}
                        className="p-2.5 rounded-full bg-red-600 text-white hover:bg-red-700 shadow-md transition-all"
                        title="Remove image"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <label
                    htmlFor="product-image-page-upload"
                    className="h-44 border-2 border-dashed border-slate-200 hover:border-blue-500 rounded-2xl flex flex-col items-center justify-center p-6 text-center cursor-pointer bg-slate-50/50 hover:bg-slate-50 transition-all"
                  >
                    <UploadCloud className="w-10 h-10 text-blue-600 mb-2 animate-bounce" />
                    <span className="text-xs font-bold text-slate-900">
                      Click to Upload or Drag & Drop Image
                    </span>
                    <span className="text-[11px] text-slate-500 font-medium mt-1">
                      JPG, PNG, WEBP (Max 5MB)
                    </span>
                  </label>
                )}
                <input
                  id="product-image-page-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileChange(e.target.files[0])}
                />
              </div>
            </div>

            {/* Product Name */}
            <div>
              <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                Product Name *
              </label>
              <input
                type="text"
                placeholder="e.g. Enterprise Network Switch 48-Port"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={loading}
                className="w-full px-4 py-3.5 rounded-xl figma-input text-xs text-slate-900 placeholder-slate-400 focus:outline-none"
              />
            </div>

            {/* Price & Stock */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                  Unit Price (₹) *
                </label>
                <div className="relative">
                  <span className="text-slate-400 font-bold absolute left-3.5 top-1/2 -translate-y-1/2 text-xs">₹</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="2999"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                    disabled={loading}
                    className="w-full pl-8 pr-4 py-3.5 rounded-xl figma-input text-xs text-slate-900 placeholder-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                  Initial Stock Quantity *
                </label>
                <div className="relative">
                  <Layers className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min="0"
                    placeholder="50"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    required
                    disabled={loading}
                    className="w-full pl-10 pr-4 py-3.5 rounded-xl figma-input text-xs text-slate-900 placeholder-slate-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Rating Score */}
            <div>
              <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                Initial Rating Score (0 to 5.0)
              </label>
              <div className="relative">
                <Star className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  placeholder="4.5"
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                  disabled={loading}
                  className="w-full pl-10 pr-4 py-3.5 rounded-xl figma-input text-xs text-slate-900 placeholder-slate-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                Description
              </label>
              <textarea
                rows={4}
                placeholder="Detailed features, specifications, or warranty instructions..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={loading}
                className="w-full px-4 py-3.5 rounded-xl figma-input text-xs text-slate-900 placeholder-slate-400 focus:outline-none resize-none"
              />
            </div>

            {/* Form Actions */}
            <div className="flex items-center gap-4 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => navigate("/products")}
                className="flex-1 py-3.5 px-4 rounded-xl btn-secondary text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3.5 px-6 rounded-xl btn-primary text-xs font-bold shadow-md flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving Product...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Save Product to Catalog</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default AddProduct;