import React from "react";
import {
  Wrench,
  Search,
  ShoppingCart,
  ShieldCheck,
  User,
  LogOut,
  Globe,
  LayoutDashboard,
  PackageSearch,
  Heart,
  Calculator,
} from "lucide-react";

export default function Navbar({
  vista,
  setVista,
  busqueda,
  setBusqueda,
  cartCount,
  favCount,
  currency,
  setCurrency,
  usuario,
  onLogout,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="bg-slate-950 text-slate-200 text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 flex-wrap">
          <span className="flex items-center gap-1.5 font-medium">
            <Globe className="w-3.5 h-3.5 text-orange-400" />
            FerreStore Global Supply — Suministros Industriales & Construcción Certificada
          </span>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setVista("cotizador")}
              className="flex items-center gap-1 text-slate-300 hover:text-orange-400 font-semibold transition"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>Cotizador de Obra</span>
            </button>
            <button
              onClick={() => setVista("rastreo")}
              className="flex items-center gap-1 text-slate-300 hover:text-orange-400 font-semibold transition"
            >
              <PackageSearch className="w-3.5 h-3.5" />
              <span>Rastrear pedido</span>
            </button>
            <div className="inline-flex rounded-md bg-slate-800 p-0.5">
              <button
                onClick={() => setCurrency("COP")}
                className={`px-2 py-0.5 rounded text-[11px] font-bold transition ${
                  currency === "COP" ? "bg-orange-500 text-white" : "text-slate-300 hover:text-white"
                }`}
              >
                COP
              </button>
              <button
                onClick={() => setCurrency("USD")}
                className={`px-2 py-0.5 rounded text-[11px] font-bold transition ${
                  currency === "USD" ? "bg-orange-500 text-white" : "text-slate-300 hover:text-white"
                }`}
              >
                USD
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4 flex-wrap">
        <button
          onClick={() => setVista("catalogo")}
          className="flex items-center gap-2.5 text-left group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 text-white flex items-center justify-center shadow-md shadow-orange-500/25 group-hover:scale-105 transition">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold tracking-tight text-slate-900 leading-none">
              Ferre<span className="text-orange-600">Store</span>
            </div>
            <div className="text-[11px] font-semibold text-slate-500 tracking-wide uppercase">
              Industrial Hardware
            </div>
          </div>
        </button>

        <div className="flex-1 max-w-md min-w-[200px] order-3 md:order-2 w-full md:w-auto">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value);
                if (vista !== "catalogo") setVista("catalogo");
              }}
              placeholder="Buscar taladros, cemento, marcas o SKU..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-100 border border-transparent focus:bg-white focus:border-orange-500 rounded-xl outline-none transition"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 order-2 md:order-3">
          {usuario?.rol === "admin" && (
            <button
              onClick={() => setVista("admin")}
              className={`px-3 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 transition ${
                vista === "admin"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <LayoutDashboard className="w-4 h-4 text-orange-500" />
              <span className="hidden sm:inline">Admin</span>
            </button>
          )}

          <button
            onClick={() => setVista("favoritos")}
            title="Mis Favoritos"
            className={`relative px-3 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 transition ${
              vista === "favoritos"
                ? "bg-rose-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-600"
            }`}
          >
            <Heart className="w-4 h-4" />
            {favCount > 0 && (
              <span className="text-[11px] font-extrabold">{favCount}</span>
            )}
          </button>

          <button
            onClick={() => setVista("carrito")}
            className={`relative px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition ${
              vista === "carrito"
                ? "bg-orange-600 text-white shadow-md shadow-orange-500/20"
                : "bg-orange-50 text-orange-700 hover:bg-orange-100"
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="hidden sm:inline">Carrito</span>
            {cartCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 text-[11px] rounded-full bg-slate-900 text-white font-extrabold">
                {cartCount}
              </span>
            )}
          </button>

          {usuario ? (
            <div className="flex items-center gap-2 bg-slate-100 pl-3 pr-1.5 py-1 rounded-xl">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span className="hidden sm:inline max-w-[110px] truncate">{usuario.nombre}</span>
              </div>
              <button
                onClick={onLogout}
                title="Cerrar sesión"
                className="p-1.5 rounded-lg hover:bg-white text-slate-500 hover:text-red-600 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setVista("login")}
              className={`px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 transition ${
                vista === "login"
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <User className="w-4 h-4" />
              <span>Ingresar</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
