import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Mail, ShieldCheck, Hash, Save, Loader2, CheckCircle2 } from "lucide-react";
import api from "../api/api";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Toast from "../components/Toast";

export function Account() {
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [productCount, setProductCount] = useState(0);
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  const navigate = useNavigate();

  const triggerToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "success" }), 3500);
  };

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const [userRes, prodRes] = await Promise.allSettled([
        api.get("/inventory/user_profile"),
        api.get("/inventory/get-products"),
      ]);

      if (userRes.status === "fulfilled") {
        const u = userRes.value.data;
        setUser(u);
        setName(u.name || "");
        setEmail(u.email || "");
      }
      if (prodRes.status === "fulfilled") {
        setProductCount((prodRes.value.data?.products || []).length);
      }
    } catch (error) {
      console.error("Account load error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!user) return;

    try {
      setSaving(true);
      await api.patch(`/inventory/update_users/${user.id}`, { name, email });
      triggerToast("Profile updated successfully!");
      fetchProfileData();
    } catch (error) {
      console.error("Profile update error:", error);
      triggerToast(error.response?.data?.message || "Failed to update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading && !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-500 gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-blue-500/30 border-t-blue-600 animate-spin" />
        <p className="text-xs font-bold text-slate-700">Loading Profile Settings...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <Toast toast={toast} onClose={() => setToast({ show: false, message: "", type: "success" })} />
      <Sidebar user={user} />

      <main className="flex-1 md:ml-64 p-4 md:p-8 max-w-5xl mx-auto w-full min-w-0">
        <Navbar
          title="Account Settings"
          subtitle="Manage user identity and credential configuration"
          user={user}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* User Profile Summary Card */}
          <div className="lg:col-span-1 figma-card p-6 text-center flex flex-col items-center justify-between">
            <div className="w-full">
              <div className="relative w-24 h-24 mx-auto mb-4">
                <div className="w-full h-full rounded-full bg-blue-600 flex items-center justify-center text-3xl font-extrabold text-white shadow-md shadow-blue-600/30">
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div className="absolute bottom-0 right-0 p-1.5 rounded-full bg-emerald-500 text-white ring-4 ring-white shadow-xs" title="Active Account">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>

              <h3 className="text-lg font-bold text-slate-900">{user?.name || "User Name"}</h3>
              <p className="text-xs text-slate-500 font-medium mt-1">{user?.email || "user@email.com"}</p>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full badge-blue text-xs font-bold mt-4">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Inventory Administrator</span>
              </div>
            </div>

            <div className="w-full pt-6 mt-6 border-t border-slate-100 grid grid-cols-2 gap-4 text-center">
              <div>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Catalog SKUs</span>
                <span className="text-base font-extrabold text-slate-900 mt-0.5 block">{productCount} Items</span>
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Account Status</span>
                <span className="text-xs font-bold text-emerald-600 mt-1 block flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                </span>
              </div>
            </div>
          </div>

          {/* Edit Form */}
          <div className="lg:col-span-2 figma-card p-6 md:p-8">
            <div className="border-b border-slate-100 pb-4 mb-6">
              <h3 className="text-base font-bold text-slate-900">Personal Information</h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">Update displayed full name and email credentials</p>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    disabled={saving}
                    className="w-full pl-10 pr-4 py-3.5 rounded-xl figma-input text-xs text-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={saving}
                    className="w-full pl-10 pr-4 py-3.5 rounded-xl figma-input text-xs text-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    System User ID
                  </label>
                  <div className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700 flex items-center gap-2">
                    <Hash className="w-4 h-4 text-blue-600" />
                    <span>User #{user?.id || "—"}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Role Privilege
                  </label>
                  <div className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-blue-700 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    <span>Inventory Manager</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3.5 rounded-xl btn-primary text-xs font-bold shadow-md flex items-center gap-2 transition-all active:scale-[0.99] disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Account;