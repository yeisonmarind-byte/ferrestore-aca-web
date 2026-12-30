import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Truck,
  Sparkles,
  Trash2,
  Plus,
  Minus,
  AlertCircle,
  PackageSearch,
  Printer,
  ArrowUpDown,
  Award,
  Clock,
  Calculator,
} from "lucide-react";
import { api, isCloudDemoMode } from "./api";
import Navbar from "./components/Navbar";
import ProductCard, { formatMoney } from "./components/ProductCard";
import AdminPanel from "./components/AdminPanel";

export default function App() {
  const [vista, setVista] = useState("catalogo");
  const [currency, setCurrency] = useState("COP");
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [categoriaActiva, setCategoriaActiva] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [ordenar, setOrdenar] = useState("destacados");
  const [productoDetalle, setProductoDetalle] = useState(null);
  const [detalleCant, setDetalleCant] = useState(1);

  const [favoritos, setFavoritos] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ferrestore_favs") || "[]");
    } catch {
      return [];
    }
  });

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ferrestore_cart") || "[]");
    } catch {
      return [];
    }
  });

  const [usuario, setUsuario] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ferrestore_user") || "null");
    } catch {
      return null;
    }
  });

  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);

  const [checkout, setCheckout] = useState({
    cliente_nombre: "",
    cliente_email: "",
    cliente_telefono: "",
    direccion_envio: "",
    ciudad: "Bogotá",
  });
  const [ordenCreada, setOrdenCreada] = useState(null);

  const [rastreoInput, setRastreoInput] = useState("ORD-100001");
  const [rastreoData, setRastreoData] = useState(null);
  const [metrosObra, setMetrosObra] = useState(25);
  const [tipoObra, setTipoObra] = useState("pintura");

  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ nombre: "", email: "", password: "" });

  const notify = (text, type = "ok") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 4000);
  };

  const cargarDatos = async () => {
    setLoading(true);
    try {
      const [cRes, pRes] = await Promise.all([
        api.getCategorias(),
        api.getProductos({ categoria_id: categoriaActiva, q: busqueda }),
      ]);
      setCategorias(cRes.categorias || []);
      setProductos(pRes.productos || []);
    } catch (e) {
      notify(e.message, "err");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, [categoriaActiva, busqueda]);

  useEffect(() => {
    localStorage.setItem("ferrestore_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("ferrestore_favs", JSON.stringify(favoritos));
  }, [favoritos]);

  const productosOrdenados = useMemo(() => {
    const arr = [...productos];
    if (ordenar === "precio_asc") arr.sort((a, b) => Number(a.precio) - Number(b.precio));
    else if (ordenar === "precio_desc") arr.sort((a, b) => Number(b.precio) - Number(a.precio));
    else if (ordenar === "stock") arr.sort((a, b) => b.stock - a.stock);
    return arr;
  }, [productos, ordenar]);

  const toggleFav = (id) => {
    setFavoritos((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const agregarAlCarrito = (producto, cantidad = 1) => {
    setCart((prev) => {
      const ex = prev.find((i) => i.id === producto.id);
      if (ex) {
        const nueva = Math.min(producto.stock, ex.cantidad + cantidad);
        return prev.map((i) => (i.id === producto.id ? { ...i, cantidad: nueva } : i));
      }
      return [...prev, { ...producto, cantidad: Math.min(producto.stock, cantidad) }];
    });
    notify(`"${producto.nombre}" agregado al carrito.`, "ok");
  };

  const cambiarCantCart = (id, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, cantidad: Math.min(i.stock, Math.max(0, i.cantidad + delta)) } : i))
        .filter((i) => i.cantidad > 0)
    );
  };

  const totalCart = cart.reduce((acc, i) => acc + Number(i.precio) * i.cantidad, 0);
  const totalItems = cart.reduce((acc, i) => acc + i.cantidad, 0);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!cart.length) return notify("El carrito está vacío.", "err");
    if (!checkout.cliente_email.includes("@")) return notify("Ingresa un correo válido.", "err");
    if (checkout.cliente_telefono.trim().length < 7) return notify("Teléfono mínimo de 7 dígitos.", "err");

    try {
      const res = await api.crearPedido({
        ...checkout,
        items: cart.map((i) => ({ producto_id: i.id, cantidad: i.cantidad })),
      });
      setOrdenCreada(res.pedido);
      setRastreoInput(res.pedido.numero_orden);
      setCart([]);
      cargarDatos();
      notify(`¡Pedido ${res.pedido.numero_orden} registrado en PostgreSQL!`, "ok");
    } catch (err) {
      notify(err.message, "err");
    }
  };

  const buscarRastreo = async (e) => {
    if (e) e.preventDefault();
    try {
      const r = await api.rastrearPedido(rastreoInput);
      setRastreoData(r.pedido);
    } catch (err) {
      setRastreoData(null);
      notify(err.message, "err");
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      const res =
        authMode === "login"
          ? await api.login({ email: authForm.email, password: authForm.password })
          : await api.register(authForm);
      localStorage.setItem("ferrestore_token", res.token);
      localStorage.setItem("ferrestore_user", JSON.stringify(res.usuario));
      setUsuario(res.usuario);
      notify(`Bienvenido, ${res.usuario.nombre}`, "ok");
      setVista(res.usuario.rol === "admin" ? "admin" : "catalogo");
    } catch (err) {
      notify(err.message, "err");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("ferrestore_token");
    localStorage.removeItem("ferrestore_user");
    setUsuario(null);
    setVista("catalogo");
    notify("Sesión cerrada.", "ok");
  };

  const pasosEstado = ["pendiente", "confirmado", "despachado", "entregado"];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar
        vista={vista}
        setVista={(v) => {
          setOrdenCreada(null);
          setVista(v);
        }}
        busqueda={busqueda}
        setBusqueda={setBusqueda}
        cartCount={totalItems}
        favCount={favoritos.length}
        currency={currency}
        setCurrency={setCurrency}
        usuario={usuario}
        onLogout={handleLogout}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-2.5 text-sm font-bold ${
              toast.type === "err"
                ? "bg-red-600 text-white border-red-700"
                : "bg-slate-900 text-white border-slate-800"
            }`}
          >
            {toast.type === "err" ? <AlertCircle className="w-5 h-5 shrink-0" /> : <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
            <span>{toast.text}</span>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* ================= VISTA 1: CATÁLOGO GLOBAL ================= */}
        {vista === "catalogo" && (
          <div className="space-y-7">
            <section className="relative rounded-3xl overflow-hidden bg-slate-950 text-white p-6 sm:p-10 shadow-xl">
              <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_top_right,#f97316,transparent_55%)]" />
              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/20 border border-orange-500/30 text-orange-300 text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5" /> Plataforma E-Commerce Full-Stack
                  </span>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                    Herramientas industriales y materiales de obra{" "}
                    <span className="text-orange-400">con entrega global.</span>
                  </h1>
                  <p className="text-slate-300 text-sm sm:text-base max-w-2xl">
                    Inventario conectado en tiempo real a PostgreSQL mediante API RESTful. Stock verificado,
                    conversión instantánea COP/USD y rastreo de órdenes en vivo.
                  </p>
                  <div className="flex flex-wrap gap-4 pt-2 text-xs sm:text-sm font-semibold text-slate-200">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" /> Garantía Certificada
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-orange-400" /> Despacho Express
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-amber-400" /> Marcas Líderes
                    </span>
                  </div>
                </div>
                <div className="lg:col-span-4 hidden lg:grid grid-cols-2 gap-3">
                  <div className="bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/10">
                    <div className="text-2xl font-extrabold text-orange-400">{productos.length}</div>
                    <div className="text-xs text-slate-300 mt-1">Productos activos</div>
                  </div>
                  <div className="bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/10">
                    <div className="text-2xl font-extrabold text-emerald-400">{categorias.length}</div>
                    <div className="text-xs text-slate-300 mt-1">Líneas técnicas</div>
                  </div>
                </div>
              </div>
            </section>

            {/* Filtros + Ordenamiento ágil */}
            <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <button
                  onClick={() => setCategoriaActiva(null)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
                    categoriaActiva === null
                      ? "bg-slate-900 text-white shadow-sm"
                      : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  Todas ({productos.length})
                </button>
                {categorias.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setCategoriaActiva(c.id)}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
                      categoriaActiva === c.id
                        ? "bg-orange-600 text-white shadow-sm"
                        : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {c.nombre} ({c.total_productos})
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <ArrowUpDown className="w-4 h-4 text-slate-400" />
                <select
                  value={ordenar}
                  onChange={(e) => setOrdenar(e.target.value)}
                  className="px-3 py-2 text-xs sm:text-sm font-bold bg-white border border-slate-200 rounded-xl outline-none"
                >
                  <option value="destacados">Ordenar: Destacados</option>
                  <option value="precio_asc">Precio: Menor a mayor</option>
                  <option value="precio_desc">Precio: Mayor a menor</option>
                  <option value="stock">Mayor disponibilidad</option>
                </select>
              </div>
            </section>

            {/* Grilla */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-80 rounded-2xl bg-slate-200 animate-pulse" />
                ))}
              </div>
            ) : productosOrdenados.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                <p className="text-slate-600 font-bold">No encontramos productos con ese filtro.</p>
                <button
                  onClick={() => {
                    setCategoriaActiva(null);
                    setBusqueda("");
                  }}
                  className="mt-3 px-4 py-2 rounded-xl bg-orange-600 text-white text-sm font-bold"
                >
                  Ver todo el catálogo
                </button>
              </div>
            ) : (
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {productosOrdenados.map((p) => (
                  <ProductCard
                    key={p.id}
                    producto={p}
                    currency={currency}
                    isFav={favoritos.includes(p.id)}
                    onToggleFav={toggleFav}
                    onVerDetalle={(prod) => {
                      setProductoDetalle(prod);
                      setDetalleCant(1);
                      setVista("detalle");
                    }}
                    onAgregar={agregarAlCarrito}
                  />
                ))}
              </section>
            )}
          </div>
        )}

        {/* ================= VISTA 2: DETALLE DE PRODUCTO ================= */}
        {vista === "detalle" && productoDetalle && (
          <div className="space-y-5">
            <button
              onClick={() => setVista("catalogo")}
              className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="w-4 h-4" /> Volver al catálogo
            </button>

            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-2">
              <div className="bg-slate-100 h-72 md:h-auto">
                <img src={productoDetalle.imagen_url} alt={productoDetalle.nombre} className="w-full h-full object-cover" />
              </div>
              <div className="p-6 sm:p-10 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-bold">
                      {productoDetalle.categoria_nombre}
                    </span>
                    <span className="font-mono text-xs text-slate-400">SKU: {productoDetalle.sku}</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{productoDetalle.nombre}</h2>
                  <div className="text-sm font-bold text-slate-500">Marca certificada: {productoDetalle.marca}</div>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed pt-2">{productoDetalle.descripcion}</p>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-3xl font-extrabold text-slate-900">
                      {formatMoney(productoDetalle.precio, currency)}
                    </span>
                    <span className="text-sm font-bold text-emerald-700">
                      Stock disponible: {productoDetalle.stock} unidades
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center border border-slate-200 rounded-xl">
                      <button onClick={() => setDetalleCant((c) => Math.max(1, c - 1))} className="p-3 hover:bg-slate-50">
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-4 font-bold">{detalleCant}</span>
                      <button
                        onClick={() => setDetalleCant((c) => Math.min(productoDetalle.stock, c + 1))}
                        className="p-3 hover:bg-slate-50"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      disabled={productoDetalle.stock <= 0}
                      onClick={() => {
                        agregarAlCarrito(productoDetalle, detalleCant);
                        setVista("carrito");
                      }}
                      className="flex-1 py-3.5 px-6 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:bg-slate-300 text-white font-bold text-sm transition shadow-lg shadow-orange-500/20"
                    >
                      Agregar e ir al carrito
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= VISTA 3: CARRITO & CHECKOUT ================= */}
        {vista === "carrito" && (
          <div className="space-y-6">
            <button
              onClick={() => setVista("catalogo")}
              className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="w-4 h-4" /> Seguir comprando
            </button>

            {ordenCreada ? (
              <div className="bg-white rounded-3xl border border-emerald-200 p-8 sm:p-12 text-center max-w-2xl mx-auto shadow-sm space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900">¡Pedido Confirmado en PostgreSQL!</h2>
                <p className="text-slate-600 text-sm">
                  Orden <b className="font-mono text-slate-900">{ordenCreada.numero_orden}</b> guardada y stock descontado transaccionalmente.
                </p>
                <div className="bg-slate-50 rounded-2xl p-4 text-sm text-left space-y-1 border border-slate-100">
                  <div><b>Cliente:</b> {ordenCreada.cliente_nombre}</div>
                  <div><b>Dirección:</b> {ordenCreada.direccion_envio}, {ordenCreada.ciudad}</div>
                  <div><b>Total:</b> {formatMoney(ordenCreada.total, currency)}</div>
                </div>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    onClick={() => window.print()}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 font-bold text-sm flex items-center gap-1.5 hover:bg-slate-50"
                  >
                    <Printer className="w-4 h-4" /> Imprimir comprobante
                  </button>
                  <button
                    onClick={() => {
                      setVista("rastreo");
                      setOrdenCreada(null);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-orange-600 text-white font-bold text-sm"
                  >
                    Rastrear mi pedido
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
                  <h2 className="text-xl font-extrabold text-slate-900">Tu Carrito ({totalItems} artículos)</h2>
                  {!cart.length ? (
                    <div className="py-10 text-center text-slate-500">
                      Tu carrito está vacío. Agrega herramientas desde el catálogo.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {cart.map((item) => (
                        <div key={item.id} className="py-4 flex items-center justify-between gap-4 flex-wrap">
                          <div className="flex items-center gap-3">
                            <img src={item.imagen_url} alt={item.nombre} className="w-16 h-16 rounded-xl object-cover bg-slate-100" />
                            <div>
                              <div className="font-bold text-slate-900 text-sm">{item.nombre}</div>
                              <div className="text-xs text-slate-500">{formatMoney(item.precio, currency)} c/u</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center border border-slate-200 rounded-lg">
                              <button onClick={() => cambiarCantCart(item.id, -1)} className="px-2.5 py-1">-</button>
                              <span className="px-2 text-sm font-bold">{item.cantidad}</span>
                              <button onClick={() => cambiarCantCart(item.id, 1)} className="px-2.5 py-1">+</button>
                            </div>
                            <div className="font-extrabold text-sm w-24 text-right">
                              {formatMoney(Number(item.precio) * item.cantidad, currency)}
                            </div>
                            <button onClick={() => cambiarCantCart(item.id, -item.cantidad)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <form onSubmit={handleCheckout} className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3 h-fit">
                  <h3 className="text-lg font-extrabold text-slate-900">Datos de Envío</h3>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Nombre completo *</label>
                    <input
                      required
                      value={checkout.cliente_nombre}
                      onChange={(e) => setCheckout({ ...checkout, cliente_nombre: e.target.value })}
                      placeholder="Ej. Juan Rodríguez"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Correo electrónico *</label>
                      <input
                        required
                        type="email"
                        value={checkout.cliente_email}
                        onChange={(e) => setCheckout({ ...checkout, cliente_email: e.target.value })}
                        placeholder="correo@ejemplo.com"
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Teléfono *</label>
                      <input
                        required
                        minLength={7}
                        value={checkout.cliente_telefono}
                        onChange={(e) => setCheckout({ ...checkout, cliente_telefono: e.target.value })}
                        placeholder="3001234567"
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-600 mb-1">Dirección *</label>
                      <input
                        required
                        value={checkout.direccion_envio}
                        onChange={(e) => setCheckout({ ...checkout, direccion_envio: e.target.value })}
                        placeholder="Calle 100 # 15-20"
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Ciudad *</label>
                      <input
                        required
                        value={checkout.ciudad}
                        onChange={(e) => setCheckout({ ...checkout, ciudad: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="font-bold text-slate-600">Total a pagar:</span>
                    <span className="text-2xl font-extrabold text-slate-900">{formatMoney(totalCart, currency)}</span>
                  </div>

                  <button
                    disabled={!cart.length}
                    type="submit"
                    className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:bg-slate-300 text-white font-bold text-sm transition"
                  >
                    Confirmar Pedido
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* ================= VISTA 4: RASTREO DE PEDIDO EN VIVO ================= */}
        {vista === "rastreo" && (
          <div className="max-w-2xl mx-auto space-y-6">
            <button onClick={() => setVista("catalogo")} className="inline-flex items-center gap-2 text-sm font-bold text-slate-600">
              <ArrowLeft className="w-4 h-4" /> Volver a la tienda
            </button>

            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-orange-50 text-orange-600">
                  <PackageSearch className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">Rastrear Estado de Pedido</h2>
                  <p className="text-xs text-slate-500">Consulta en tiempo real directamente en la tabla pedidos de PostgreSQL</p>
                </div>
              </div>

              <form onSubmit={buscarRastreo} className="flex gap-2">
                <input
                  required
                  value={rastreoInput}
                  onChange={(e) => setRastreoInput(e.target.value)}
                  placeholder="Ej. ORD-100001"
                  className="flex-1 px-4 py-2.5 text-sm border border-slate-200 rounded-xl font-mono uppercase"
                />
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-orange-600 text-white text-sm font-bold transition">
                  Consultar
                </button>
              </form>

              {rastreoData && (
                <div className="pt-4 border-t border-slate-100 space-y-4">
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <div>
                      <div className="font-mono font-extrabold text-lg">{rastreoData.numero_orden}</div>
                      <div className="text-xs text-slate-500">{rastreoData.cliente_nombre} · {rastreoData.ciudad}</div>
                    </div>
                    <span className="text-lg font-extrabold text-orange-600">{formatMoney(rastreoData.total, currency)}</span>
                  </div>

                  {/* Línea de progreso */}
                  <div className="grid grid-cols-4 gap-2 pt-2">
                    {pasosEstado.map((st, idx) => {
                      const currentIdx = pasosEstado.indexOf(rastreoData.estado);
                      const activo = idx <= currentIdx && rastreoData.estado !== "cancelado";
                      return (
                        <div key={st} className={`p-2.5 rounded-xl text-center border text-xs font-bold capitalize ${activo ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-slate-50 border-slate-200 text-slate-400"}`}>
                          {activo ? <CheckCircle2 className="w-4 h-4 mx-auto mb-1" /> : <Clock className="w-4 h-4 mx-auto mb-1" />}
                          {st}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= VISTA 5: FAVORITOS ================= */}
        {vista === "favoritos" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-extrabold text-slate-900">Mis Productos Favoritos</h2>
              <button onClick={() => setVista("catalogo")} className="text-sm font-bold text-orange-600">
                ← Volver al catálogo
              </button>
            </div>
            {productos.filter((p) => favoritos.includes(p.id)).length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
                Aún no has marcado productos favoritos. Haz clic en el corazón de cualquier herramienta.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {productos
                  .filter((p) => favoritos.includes(p.id))
                  .map((p) => (
                    <ProductCard
                      key={p.id}
                      producto={p}
                      currency={currency}
                      isFav={true}
                      onToggleFav={toggleFav}
                      onVerDetalle={(prod) => {
                        setProductoDetalle(prod);
                        setDetalleCant(1);
                        setVista("detalle");
                      }}
                      onAgregar={agregarAlCarrito}
                    />
                  ))}
              </div>
            )}
          </div>
        )}

        {/* ================= VISTA 6: LOGIN / REGISTRO ================= */}
        {vista === "login" && (
          <div className="max-w-md mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
            <div className="text-center">
              <h2 className="text-2xl font-extrabold text-slate-900">
                {authMode === "login" ? "Iniciar Sesión" : "Crear Cuenta"}
              </h2>
              <p className="text-xs text-slate-500 mt-1">Autenticación segura con JWT y contraseñas encriptadas</p>
            </div>

            <form onSubmit={handleAuth} className="space-y-3">
              {authMode === "register" && (
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Nombre completo</label>
                  <input required value={authForm.nombre} onChange={(e) => setAuthForm({ ...authForm, nombre: e.target.value })} className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl" />
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Correo electrónico</label>
                <input required type="email" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} placeholder="admin@ferrestore.com" className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Contraseña</label>
                <input required type="password" minLength={6} value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} placeholder="••••••" className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl" />
              </div>
              <button type="submit" className="w-full py-3 rounded-xl bg-slate-900 hover:bg-orange-600 text-white font-bold text-sm transition">
                {authMode === "login" ? "Ingresar" : "Registrarme"}
              </button>
            </form>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="text-[11px] font-bold uppercase text-slate-400 text-center">Credenciales rápidas de demostración</div>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setAuthForm({ ...authForm, email: "admin@ferrestore.com", password: "Admin123!" })} className="py-2 px-3 rounded-xl bg-orange-50 text-orange-700 text-xs font-bold hover:bg-orange-100">
                  Admin Demo
                </button>
                <button type="button" onClick={() => setAuthForm({ ...authForm, email: "cliente@ferrestore.com", password: "Cliente123!" })} className="py-2 px-3 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200">
                  Cliente Demo
                </button>
              </div>
            </div>

            <div className="text-center text-xs text-slate-500">
              {authMode === "login" ? (
                <button onClick={() => setAuthMode("register")} className="font-bold text-orange-600 hover:underline">¿No tienes cuenta? Regístrate aquí</button>
              ) : (
                <button onClick={() => setAuthMode("login")} className="font-bold text-orange-600 hover:underline">¿Ya tienes cuenta? Inicia sesión</button>
              )}
            </div>
          </div>
        )}

        {/* ================= VISTA 7: PANEL ADMIN ================= */}
        {vista === "admin" && usuario?.rol === "admin" && (
          <AdminPanel categorias={categorias} productos={productos} currency={currency} onRefresh={cargarDatos} onNotify={notify} />
        )}

        {/* ================= VISTA 8: COTIZADOR DE OBRA INTERACTIVO ================= */}
        {vista === "cotizador" && (
          <div className="max-w-2xl mx-auto space-y-6">
            <button onClick={() => setVista("catalogo")} className="inline-flex items-center gap-2 text-sm font-bold text-slate-600">
              <ArrowLeft className="w-4 h-4" /> Volver a la tienda
            </button>
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-orange-50 text-orange-600">
                  <Calculator className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">Calculadora Rápida de Materiales</h2>
                  <p className="text-xs text-slate-500">Calcula cuánto material necesitas según los metros cuadrados (m²) de tu proyecto</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Tipo de trabajo</label>
                  <select
                    value={tipoObra}
                    onChange={(e) => setTipoObra(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm font-bold border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="pintura">Pintura de Muros / Fachada</option>
                    <option value="cemento">Losa o Piso en Cemento</option>
                    <option value="cable">Instalación Eléctrica (Cableado)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Área estimada (m²)</label>
                  <input
                    type="number"
                    min="1"
                    max="5000"
                    value={metrosObra}
                    onChange={(e) => setMetrosObra(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3 py-2.5 text-sm font-bold border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              {(() => {
                const sku = tipoObra === "pintura" ? "FS-4001" : tipoObra === "cemento" ? "FS-3001" : "FS-6001";
                const rend = tipoObra === "pintura" ? 35 : tipoObra === "cemento" ? 4 : 18;
                const cant = Math.max(1, Math.ceil(metrosObra / rend));
                const prod = productos.find((p) => p.sku === sku) || productos[0];
                if (!prod) return null;
                return (
                  <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-bold uppercase text-orange-600">Recomendación técnica para {metrosObra} m²</div>
                      <div className="text-lg font-extrabold text-slate-900 mt-0.5">{cant} unidad(es) de {prod.nombre}</div>
                      <div className="text-sm font-bold text-slate-600 mt-1">
                        Costo estimado: {formatMoney(Number(prod.precio) * cant, currency)}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        agregarAlCarrito(prod, cant);
                        setVista("carrito");
                      }}
                      className="px-5 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm shrink-0"
                    >
                      Agregar {cant} al Carrito
                    </button>
                  </div>
                );
              })()}
            </div>
          </div>
        )}
      </main>

      <footer className="bg-slate-950 text-slate-400 text-xs py-6 px-4 mt-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <div>
            <b className="text-white">FerreStore Global</b> — {isCloudDemoMode() ? "🌐 Cloud Global (Firebase Hosting)" : "🟢 Conectado a PostgreSQL en vivo"}
          </div>
          <div>API Docs en <code>/api-docs</code> (Swagger OpenAPI)</div>
        </div>
      </footer>
    </div>
  );
}
