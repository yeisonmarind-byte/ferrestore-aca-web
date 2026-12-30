import React, { useState } from "react";
import { ShoppingBag, Eye, PackageCheck, Heart } from "lucide-react";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=800&q=80";

export function formatMoney(cop, currency) {
  const num = Number(cop || 0);
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(num / 4100);
  }
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(num);
}

export default function ProductCard({ producto, currency, isFav, onToggleFav, onVerDetalle, onAgregar }) {
  const [imgSrc, setImgSrc] = useState(producto.imagen_url || FALLBACK_IMG);
  const sinStock = producto.stock <= 0;

  return (
    <article className="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-0.5 hover:border-orange-200 transition-all duration-200 flex flex-col">
      <div className="relative h-48 bg-slate-100 overflow-hidden">
        <img
          src={imgSrc}
          onError={() => setImgSrc(FALLBACK_IMG)}
          loading="lazy"
          alt={producto.nombre}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
        <div className="absolute top-3 left-3 flex gap-1.5">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-950/80 text-white backdrop-blur-sm">
            {producto.marca}
          </span>
          {producto.destacado && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-500 text-white shadow">
              Destacado
            </span>
          )}
        </div>
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <button
            onClick={() => onToggleFav(producto.id)}
            title="Guardar en favoritos"
            className={`p-2 rounded-xl shadow backdrop-blur-sm transition ${
              isFav ? "bg-rose-600 text-white" : "bg-white/90 text-slate-700 hover:text-rose-600"
            }`}
          >
            <Heart className={`w-4 h-4 ${isFav ? "fill-current" : ""}`} />
          </button>
          <button
            onClick={() => onVerDetalle(producto)}
            title="Ver ficha técnica"
            className="p-2 rounded-xl bg-white/90 text-slate-800 shadow hover:bg-orange-600 hover:text-white transition"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-orange-600 mb-1">
            <span className="truncate">{producto.categoria_nombre}</span>
            <span className="text-slate-400 font-mono">{producto.sku}</span>
          </div>
          <h3
            onClick={() => onVerDetalle(producto)}
            className="font-bold text-slate-900 text-base leading-snug cursor-pointer hover:text-orange-600 transition line-clamp-2"
          >
            {producto.nombre}
          </h3>
          <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{producto.descripcion}</p>
        </div>

        <div className="pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xl font-extrabold text-slate-900">
              {formatMoney(producto.precio, currency)}
            </span>
            <span
              className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${
                sinStock ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-700"
              }`}
            >
              <PackageCheck className="w-3.5 h-3.5" />
              {sinStock ? "Agotado" : `${producto.stock} disp.`}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            <button
              onClick={() => onVerDetalle(producto)}
              className="col-span-2 py-2 px-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              Detalles
            </button>
            <button
              disabled={sinStock}
              onClick={() => onAgregar(producto, 1)}
              className="col-span-3 py-2 px-3 rounded-xl bg-slate-900 hover:bg-orange-600 disabled:bg-slate-300 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              {sinStock ? "Sin stock" : "Agregar"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
