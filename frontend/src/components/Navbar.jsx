import React from "react";
import { Bell, PlusCircle, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function Navbar({ title, subtitle, user, onAddProductClick, lowStockCount = 0 }) {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200 px-6 py-4 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
      {/* Page Title & Subtitle */}
      <div>
        <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          {title}
        </h1>
        {subtitle && <p className="text-xs md:text-sm text-slate-500 font-medium mt-0.5">{subtitle}</p>}
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-3 self-end md:self-auto">
        {/* Red Critical Low Stock Indicator */}
        {lowStockCount > 0 && (
          <button
            onClick={() => navigate("/products?filter=low")}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full badge-red text-xs font-bold hover:bg-red-100 transition-all animate-pulse"
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{lowStockCount} Critical Alert</span>
          </button>
        )}

        {/* Royal Blue Add Product CTA */}
        {onAddProductClick && (
          <button
            onClick={onAddProductClick}
            className="flex items-center gap-2 px-4 py-2 rounded-xl btn-primary text-xs md:text-sm shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Item</span>
          </button>
        )}

        {/* Notification Bell */}
        <div className="relative p-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer transition-colors shadow-2xs">
          <Bell className="w-4 h-4" />
          {lowStockCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-600 ring-2 ring-white" />
          )}
        </div>

        {/* User Mini Avatar */}
        <div
          onClick={() => navigate("/account")}
          className="flex items-center gap-2.5 pl-2 cursor-pointer group"
        >
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold shadow-xs ring-2 ring-blue-500/20 group-hover:ring-blue-500/60 transition-all">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>
          <span className="text-xs font-bold text-slate-900 group-hover:text-blue-600 hidden lg:inline-block">
            {user?.name || "User"}
          </span>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
