const API_BASE =
  import.meta.env.VITE_API_URL ||
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    ? "/api"
    : "http://localhost:4100/api");

async function request(path, options = {}) {
  const token = localStorage.getItem("ferrestore_token");
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Error HTTP ${res.status}`);
  }
  return data;
}

export const api = {
  health: () => request("/health"),
  getCategorias: () => request("/categorias"),
  getProductos: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.categoria_id) qs.set("categoria_id", params.categoria_id);
    if (params.q) qs.set("q", params.q);
    if (params.destacado) qs.set("destacado", "true");
    const qstr = qs.toString();
    return request(`/productos${qstr ? "?" + qstr : ""}`);
  },
  getProducto: (id) => request(`/productos/${id}`),
  crearProducto: (body) => request("/productos", { method: "POST", body: JSON.stringify(body) }),
  actualizarProducto: (id, body) => request(`/productos/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  eliminarProducto: (id) => request(`/productos/${id}`, { method: "DELETE" }),

  login: (body) => request("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  register: (body) => request("/auth/register", { method: "POST", body: JSON.stringify(body) }),

  getPedidos: () => request("/pedidos"),
  rastrearPedido: (orden) => request(`/pedidos/rastrear/${encodeURIComponent(orden)}`),
  crearPedido: (body) => request("/pedidos", { method: "POST", body: JSON.stringify(body) }),
  actualizarEstadoPedido: (id, estado) =>
    request(`/pedidos/${id}/estado`, { method: "PATCH", body: JSON.stringify({ estado }) }),
};
