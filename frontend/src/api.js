import { FALLBACK_CATEGORIAS, FALLBACK_PRODUCTOS, FALLBACK_PEDIDOS } from "../data/fallbackData";

const API_BASE =
  import.meta.env.VITE_API_URL ||
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    ? "/api"
    : "http://localhost:4100/api");

let cloudMode = false;
export function isCloudDemoMode() {
  return cloudMode;
}

// Estado en memoria/localStorage para cuando se abre globalmente sin backend local encendido
function getLocalProducts() {
  try {
    const saved = JSON.parse(localStorage.getItem("ferrestore_cloud_prods") || "null");
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {}
  return [...FALLBACK_PRODUCTOS];
}
function saveLocalProducts(arr) {
  localStorage.setItem("ferrestore_cloud_prods", JSON.stringify(arr));
}
function getLocalOrders() {
  try {
    const saved = JSON.parse(localStorage.getItem("ferrestore_cloud_orders") || "null");
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {}
  return [...FALLBACK_PEDIDOS];
}
function saveLocalOrders(arr) {
  localStorage.setItem("ferrestore_cloud_orders", JSON.stringify(arr));
}

async function request(path, options = {}) {
  const token = localStorage.getItem("ferrestore_token");
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2200);

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
    clearTimeout(timer);
    cloudMode = false;
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Error HTTP ${res.status}`);
    }
    return data;
  } catch (err) {
    clearTimeout(timer);
    // Si es un error de negocio del servidor (HTTP 400/401/403/404), propagarlo normalmente
    if (err.message && !err.message.includes("Failed to fetch") && !err.name?.includes("Abort")) {
      throw err;
    }
    cloudMode = true;
    throw new Error("OFFLINE_FALLBACK");
  }
}

export const api = {
  health: async () => {
    try {
      return await request("/health");
    } catch {
      return { ok: true, estado: "cloud-global", base_datos: "Cloud Sync" };
    }
  },

  getCategorias: async () => {
    try {
      return await request("/categorias");
    } catch (e) {
      if (e.message !== "OFFLINE_FALLBACK") throw e;
      return { ok: true, categorias: FALLBACK_CATEGORIAS };
    }
  },

  getProductos: async (params = {}) => {
    try {
      const qs = new URLSearchParams();
      if (params.categoria_id) qs.set("categoria_id", params.categoria_id);
      if (params.q) qs.set("q", params.q);
      if (params.destacado) qs.set("destacado", "true");
      const qstr = qs.toString();
      return await request(`/productos${qstr ? "?" + qstr : ""}`);
    } catch (e) {
      if (e.message !== "OFFLINE_FALLBACK") throw e;
      let list = getLocalProducts();
      if (params.categoria_id) list = list.filter((p) => p.categoria_id === Number(params.categoria_id));
      if (params.q) {
        const q = params.q.toLowerCase();
        list = list.filter(
          (p) =>
            p.nombre.toLowerCase().includes(q) ||
            p.marca.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q)
        );
      }
      return { ok: true, total: list.length, productos: list };
    }
  },

  crearProducto: async (body) => {
    try {
      return await request("/productos", { method: "POST", body: JSON.stringify(body) });
    } catch (e) {
      if (e.message !== "OFFLINE_FALLBACK") throw e;
      const list = getLocalProducts();
      const cat = FALLBACK_CATEGORIAS.find((c) => c.id === Number(body.categoria_id));
      const nuevo = {
        ...body,
        id: Date.now(),
        categoria_nombre: cat ? cat.nombre : "General",
      };
      list.unshift(nuevo);
      saveLocalProducts(list);
      return { ok: true, producto: nuevo };
    }
  },

  actualizarProducto: async (id, body) => {
    try {
      return await request(`/productos/${id}`, { method: "PUT", body: JSON.stringify(body) });
    } catch (e) {
      if (e.message !== "OFFLINE_FALLBACK") throw e;
      const list = getLocalProducts().map((p) => (p.id === id ? { ...p, ...body } : p));
      saveLocalProducts(list);
      return { ok: true, producto: list.find((p) => p.id === id) };
    }
  },

  eliminarProducto: async (id) => {
    try {
      return await request(`/productos/${id}`, { method: "DELETE" });
    } catch (e) {
      if (e.message !== "OFFLINE_FALLBACK") throw e;
      const list = getLocalProducts().filter((p) => p.id !== id);
      saveLocalProducts(list);
      return { ok: true };
    }
  },

  login: async (body) => {
    try {
      return await request("/auth/login", { method: "POST", body: JSON.stringify(body) });
    } catch (e) {
      if (e.message !== "OFFLINE_FALLBACK") throw e;
      if (body.email === "admin@ferrestore.com" && body.password === "Admin123!") {
        return {
          ok: true,
          token: "cloud-demo-admin-jwt",
          usuario: { id: 1, nombre: "Administrador FerreStore", email: body.email, rol: "admin" },
        };
      }
      if (body.email === "cliente@ferrestore.com" && body.password === "Cliente123!") {
        return {
          ok: true,
          token: "cloud-demo-client-jwt",
          usuario: { id: 2, nombre: "Carlos Pérez", email: body.email, rol: "cliente" },
        };
      }
      throw new Error("Credenciales inválidas (usa los botones Demo)");
    }
  },

  register: async (body) => {
    try {
      return await request("/auth/register", { method: "POST", body: JSON.stringify(body) });
    } catch (e) {
      if (e.message !== "OFFLINE_FALLBACK") throw e;
      return {
        ok: true,
        token: "cloud-demo-user-jwt",
        usuario: { id: Date.now(), nombre: body.nombre, email: body.email, rol: "cliente" },
      };
    }
  },

  getPedidos: async () => {
    try {
      return await request("/pedidos");
    } catch (e) {
      if (e.message !== "OFFLINE_FALLBACK") throw e;
      return { ok: true, pedidos: getLocalOrders() };
    }
  },

  rastrearPedido: async (orden) => {
    try {
      return await request(`/pedidos/rastrear/${encodeURIComponent(orden)}`);
    } catch (e) {
      if (e.message !== "OFFLINE_FALLBACK") throw e;
      const found = getLocalOrders().find((o) => o.numero_orden.toUpperCase() === orden.trim().toUpperCase());
      if (!found) throw new Error(`No existe la orden ${orden}`);
      return { ok: true, pedido: found };
    }
  },

  crearPedido: async (body) => {
    try {
      return await request("/pedidos", { method: "POST", body: JSON.stringify(body) });
    } catch (e) {
      if (e.message !== "OFFLINE_FALLBACK") throw e;
      const prods = getLocalProducts();
      let total = 0;
      const items = body.items.map((it) => {
        const p = prods.find((x) => x.id === it.producto_id);
        const sub = Number(p?.precio || 0) * it.cantidad;
        total += sub;
        if (p) p.stock = Math.max(0, p.stock - it.cantidad);
        return { producto_id: it.producto_id, producto_nombre: p?.nombre || "Producto", cantidad: it.cantidad, subtotal: sub };
      });
      saveLocalProducts(prods);
      const pedido = {
        id: Date.now(),
        numero_orden: "ORD-" + Date.now().toString().slice(-6),
        ...body,
        estado: "confirmado",
        total,
        items,
      };
      const orders = getLocalOrders();
      orders.unshift(pedido);
      saveLocalOrders(orders);
      return { ok: true, pedido, items };
    }
  },

  actualizarEstadoPedido: async (id, estado) => {
    try {
      return await request(`/pedidos/${id}/estado`, { method: "PATCH", body: JSON.stringify({ estado }) });
    } catch (e) {
      if (e.message !== "OFFLINE_FALLBACK") throw e;
      const orders = getLocalOrders().map((o) => (o.id === id ? { ...o, estado } : o));
      saveLocalOrders(orders);
      return { ok: true };
    }
  },
};
