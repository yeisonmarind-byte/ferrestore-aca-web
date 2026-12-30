import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Package, ClipboardList, RefreshCw } from "lucide-react";
import { api } from "../api";
import { formatMoney } from "./ProductCard";

export default function AdminPanel({ categorias, productos, currency, onRefresh, onNotify }) {
  const [pedidos, setPedidos] = useState([]);
  const [subTab, setSubTab] = useState("inventario");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    sku: "",
    nombre: "",
    descripcion: "",
    precio: "",
    stock: "",
    marca: "",
    imagen_url: "",
    categoria_id: categorias[0]?.id || 1,
    destacado: false,
  });

  const cargarPedidos = async () => {
    try {
      const r = await api.getPedidos();
      setPedidos(r.pedidos || []);
    } catch (e) {
      onNotify(e.message, "err");
    }
  };

  useEffect(() => {
    cargarPedidos();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      sku: "",
      nombre: "",
      descripcion: "",
      precio: "",
      stock: "",
      marca: "",
      imagen_url: "",
      categoria_id: categorias[0]?.id || 1,
      destacado: false,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim() || Number(form.precio) <= 0) {
      return onNotify("Nombre y precio mayor a 0 son obligatorios.", "err");
    }
    try {
      if (editingId) {
        await api.actualizarProducto(editingId, {
          nombre: form.nombre,
          descripcion: form.descripcion,
          precio: Number(form.precio),
          stock: Number(form.stock),
          marca: form.marca,
          imagen_url: form.imagen_url,
          categoria_id: Number(form.categoria_id),
          destacado: form.destacado,
        });
        onNotify("Producto actualizado correctamente en PostgreSQL.", "ok");
      } else {
        await api.crearProducto({
          ...form,
          precio: Number(form.precio),
          stock: Number(form.stock || 0),
          categoria_id: Number(form.categoria_id),
        });
        onNotify("Producto creado en PostgreSQL (HTTP 201).", "ok");
      }
      resetForm();
      onRefresh();
    } catch (err) {
      onNotify(err.message, "err");
    }
  };

  const startEdit = (p) => {
    setEditingId(p.id);
    setForm({
      sku: p.sku,
      nombre: p.nombre,
      descripcion: p.descripcion,
      precio: String(Number(p.precio)),
      stock: String(p.stock),
      marca: p.marca,
      imagen_url: p.imagen_url || "",
      categoria_id: p.categoria_id,
      destacado: p.destacado,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`¿Eliminar "${p.nombre}" (${p.sku})?`)) return;
    try {
      await api.eliminarProducto(p.id);
      onNotify(`Producto ${p.sku} eliminado correctamente.`, "ok");
      onRefresh();
    } catch (err) {
      onNotify(err.message, "err");
    }
  };

  const cambiarEstado = async (id, estado) => {
    try {
      await api.actualizarEstadoPedido(id, estado);
      onNotify(`Estado del pedido actualizado a "${estado}".`, "ok");
      cargarPedidos();
    } catch (err) {
      onNotify(err.message, "err");
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-lg">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-orange-400">
            Administración Full-Stack
          </span>
          <h2 className="text-2xl font-extrabold mt-1">Panel de Control — FerreStore</h2>
          <p className="text-sm text-slate-300 mt-0.5">
            Gestiona el CRUD completo de productos en PostgreSQL y el estado de las órdenes.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setSubTab("inventario")}
            className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition ${
              subTab === "inventario" ? "bg-orange-500 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            <Package className="w-4 h-4" /> Inventario ({productos.length})
          </button>
          <button
            onClick={() => {
              setSubTab("pedidos");
              cargarPedidos();
            }}
            className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition ${
              subTab === "pedidos" ? "bg-orange-500 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            <ClipboardList className="w-4 h-4" /> Pedidos ({pedidos.length})
          </button>
        </div>
      </div>

      {subTab === "inventario" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulario Crear / Editar */}
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3 h-fit"
          >
            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
              {editingId ? <Pencil className="w-4 h-4 text-orange-500" /> : <Plus className="w-4 h-4 text-orange-500" />}
              {editingId ? "Editar Producto" : "Nuevo Producto"}
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">SKU *</label>
                <input
                  required
                  disabled={Boolean(editingId)}
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  placeholder="FS-7001"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl disabled:bg-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Marca *</label>
                <input
                  required
                  value={form.marca}
                  onChange={(e) => setForm({ ...form, marca: e.target.value })}
                  placeholder="Makita / Bosch"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Nombre del producto *</label>
              <input
                required
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                placeholder="Ej. Sierra Circular 7-1/4"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Categoría *</label>
              <select
                value={form.categoria_id}
                onChange={(e) => setForm({ ...form, categoria_id: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
              >
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Precio (COP) *</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={form.precio}
                  onChange={(e) => setForm({ ...form, precio: e.target.value })}
                  placeholder="150000"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Stock *</label>
                <input
                  required
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  placeholder="25"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Descripción técnica *</label>
              <textarea
                required
                rows="3"
                value={form.descripcion}
                onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                placeholder="Especificaciones clave..."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">URL de imagen (opcional)</label>
              <input
                value={form.imagen_url}
                onChange={(e) => setForm({ ...form, imagen_url: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>

            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.destacado}
                onChange={(e) => setForm({ ...form, destacado: e.target.checked })}
                className="rounded text-orange-600"
              />
              Marcar como producto destacado
            </label>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold transition"
              >
                {editingId ? "Guardar Cambios" : "Crear Producto"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>

          {/* Tabla de productos */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900">Productos registrados en Base de Datos</h3>
              <button
                onClick={onRefresh}
                className="text-xs font-bold text-slate-600 hover:text-orange-600 flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Refrescar
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">SKU</th>
                    <th className="px-4 py-3">Producto</th>
                    <th className="px-4 py-3">Precio</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {productos.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-slate-600">{p.sku}</td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{p.nombre}</div>
                        <div className="text-xs text-slate-500">{p.categoria_nombre} · {p.marca}</div>
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900">{formatMoney(p.precio, currency)}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700">
                          {p.stock} uds
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            onClick={() => startEdit(p)}
                            className="p-2 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100"
                            title="Editar"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(p)}
                            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900">Historial de Pedidos (Relación Pedidos ↔ Productos)</h3>
            <button onClick={cargarPedidos} className="text-xs font-bold text-orange-600 flex items-center gap-1">
              <RefreshCw className="w-3.5 h-3.5" /> Actualizar
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Orden</th>
                  <th className="px-4 py-3">Cliente & Envío</th>
                  <th className="px-4 py-3">Productos</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pedidos.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">{o.numero_orden}</td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{o.cliente_nombre}</div>
                      <div className="text-xs text-slate-500">
                        {o.ciudad} · {o.direccion_envio} · {o.cliente_telefono}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {(o.items || []).map((it, i) => (
                        <div key={i}>
                          • {it.cantidad}x {it.producto_nombre}
                        </div>
                      ))}
                    </td>
                    <td className="px-4 py-3 font-extrabold text-slate-900">{formatMoney(o.total, currency)}</td>
                    <td className="px-4 py-3">
                      <select
                        value={o.estado}
                        onChange={(e) => cambiarEstado(o.id, e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold bg-white"
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="confirmado">Confirmado</option>
                        <option value="despachado">Despachado</option>
                        <option value="entregado">Entregado</option>
                        <option value="cancelado">Cancelado</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
