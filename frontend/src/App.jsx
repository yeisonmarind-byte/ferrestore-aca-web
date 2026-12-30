import React, { useEffect, useState } from "react";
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
} from "lucide-react";
import { api } from "./api";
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
  const [productoDetalle, setProductoDetalle] = useState(null);
  const [detalleCant, setDetalleCant] = useState(1);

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

  // Estados de Checkout
  const [checkout, setCheckout] = useState({
    cliente_nombre: "",
    cliente_email: "",
    cliente_telefono: "",
    direccion_envio: "",
    ciudad: "Bogotá",
  });
  const [ordenCreada, setOrdenCreada] = useState(null);

  // Estados de Login / Registro
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ nombre: "", email: "", password: "" });

  const notify = (text, type = "ok") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 4500);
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
    if (!checkout.cliente_email.includes("@")) return notify("Ingresa un correo electrónico válido.", "err");
    if (checkout.cliente_telefono.trim().length < 7) return notify("Ingresa un teléfono válido (mín. 7 dígitos).", "err");

    try {
      const res = await api.crearPedido({
        ...checkout,
        items: cart.map((i) => ({ producto_id: i.id, cantidad: i.cantidad })),
      });
      setOrdenCreada(res.pedido);
      setCart([]);
      cargarDatos();
      notify(`¡Pedido ${res.pedido.numero_orden} registrado con éxito!`, "ok");
    } catch (err) {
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
        currency={currency}
        setCurrency={setCurrency}
        usuario={usuario}
        onLogout={handleLogout}
      />

      {/* Toast flotante */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md animate-bounce">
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
          <div className="space-y-8">
            {/* Hero Banner */}
            <section className="relative rounded-3xl overflow-hidden bg-slate-950 text-white p-6 sm:p-10 shadow-xl">
              <div className="absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_top_right,#f97316,transparent_55%)]" />
              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/20 border border-orange-500/30 text-orange-300 text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5" /> Plataforma Full-Stack Cloud Ready
                  </span>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                    Herramientas profesionales y materiales de obra{" "}
                    <span className="text-orange-400">al alcance de un clic.</span>
                  </h1>
                  <p className="text-slate-300 text-sm sm:text-base max-w-2xl">
                    Catálogo global en tiempo real respaldado por PostgreSQL y API RESTful. Stock verificado,
                    conversión instantánea COP/USD y despacho garantizado.
                  </p>
                  <div className="flex flex-wrap gap-4 pt-2 text-xs sm:text-sm font-semibold text-slate-200">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" /> Garantía Industrial
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-orange-400" /> Envíos a todo el país
                    </span>
                  </div>
                </div>
                <div className="lg:col-span-4 hidden lg:grid grid-cols-2 gap-3">
                  <div className="bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/10">
                    <div className="text-2xl font-extrabold text-orange-400">{productos.length}</div>
                    <div className="text-xs text-slate-300 mt-1">Productos en catálogo</div>
                  </div>
                  <div className="bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/10">
                    <div className="text-2xl font-extrabold text-emerald-400">{categorias.length}</div>
                    <div className="text-xs text-slate-300 mt-1">Líneas especializadas</div>
                  </div>
                </div>
              </div>
            </section>

            {/* Filtros por categoría */}
            <section className="flex items-center gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => setCategoriaActiva(null)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
                  categoriaActiva === null
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                Todas las categorías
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
            </section>

            {/* Grilla de productos */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-80 rounded-2xl bg-slate-200 animate-pulse" />
                ))}
              </div>
            ) : productos.length === 0 ? (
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
                {productos.map((p) => (
                  <ProductCard
                    key={p.id}
                    producto={p}
                    currency={currency}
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
                <img
                  src={productoDetalle.imagen_url}
                  alt={productoDetalle.nombre}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 sm:p-10 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-bold">
                      {productoDetalle.categoria_nombre}
                    </span>
                    <span className="font-mono text-xs text-slate-400">SKU: {productoDetalle.sku}</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    {productoDetalle.nombre}
                  </h2>
                  <div className="text-sm font-bold text-slate-500">Marca: {productoDetalle.marca}</div>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed pt-2">
                    {productoDetalle.descripcion}
                  </p>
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
                      <button
                        onClick={() => setDetalleCant((c) => Math.max(1, c - 1))}
                        className="p-3 hover:bg-slate-50"
                      >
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
                      Agregar y ir al carrito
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
                  Tu orden <b className="font-mono text-slate-900">{ordenCreada.numero_orden}</b> fue guardada y el
                  stock de los productos ya fue descontado transaccionalmente.
                </p>
                <div className="bg-slate-50 rounded-2xl p-4 text-sm text-left space-y-1 border border-slate-100">
                  <div><b>Cliente:</b> {ordenCreada.cliente_nombre}</div>
                  <div><b>Dirección:</b> {ordenCreada.direccion_envio}, {ordenCreada.ciudad}</div>
                  <div><b>Total pagado:</b> {formatMoney(ordenCreada.total, currency)}</div>
                </div>
                <button
                  onClick={() => {
                    setOrdenCreada(null);
                    setVista("catalogo");
                  }}
                  className="px-6 py-3 rounded-xl bg-slate-900 text-white font-bold text-sm"
                >
                  Volver a la tienda
                </button>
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
                            <img
                              src={item.imagen_url}
                              alt={item.nombre}
                              className="w-16 h-16 rounded-xl object-cover bg-slate-100"
                            />
                            <div>
                              <div className="font-bold text-slate-900 text-sm">{item.nombre}</div>
                              <div className="text-xs text-slate-500">
                                {formatMoney(item.precio, currency)} c/u
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center border border-slate-200 rounded-lg">
                              <button onClick={() => cambiarCantCart(item.id, -1)} className="px-2.5 py-1">
                                -
                              </button>
                              <span className="px-2 text-sm font-bold">{item.cantidad}</span>
                              <button onClick={() => cambiarCantCart(item.id, 1)} className="px-2.5 py-1">
                                +
                              </button>
                            </div>
                            <div className="font-extrabold text-sm w-24 text-right">
                              {formatMoney(Number(item.precio) * item.cantidad, currency)}
                            </div>
                            <button
                              onClick={() => cambiarCantCart(item.id, -item.cantidad)}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Formulario de envío con validaciones */}
                <form
                  onSubmit={handleCheckout}
                  className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3 h-fit"
                >
                  <h3 className="text-lg font-extrabold text-slate-900">Datos de Envío y Confirmación</h3>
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
                      <label className="block text-xs font-bold text-slate-600 mb-1">Dirección de entrega *</label>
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

        {/* ================= VISTA 4: LOGIN / REGISTRO ================= */}
        {vista === "login" && (
          <div className="max-w-md mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
            <div className="text-center">
              <h2 className="text-2xl font-extrabold text-slate-900">
                {authMode === "login" ? "Iniciar Sesión" : "Crear Cuenta"}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Autenticación segura con JWT y contraseñas encriptadas (bcrypt)
              </p>
            </div>

            <form onSubmit={handleAuth} className="space-y-3">
              {authMode === "register" && (
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Nombre completo</label>
                  <input
                    required
                    value={authForm.nombre}
                    onChange={(e) => setAuthForm({ ...authForm, nombre: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Correo electrónico</label>
                <input
                  required
                  type="email"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  placeholder="admin@ferrestore.com"
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Contraseña</label>
                <input
                  required
                  type="password"
                  minLength={6}
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  placeholder="••••••"
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-slate-900 hover:bg-orange-600 text-white font-bold text-sm transition"
              >
                {authMode === "login" ? "Ingresar" : "Registrarme"}
              </button>
            </form>

            {/* Accesos rápidos de demo */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="text-[11px] font-bold uppercase text-slate-400 text-center">
                Credenciales rápidas de demostración
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAuthForm({ ...authForm, email: "admin@ferrestore.com", password: "Admin123!" })}
                  className="py-2 px-3 rounded-xl bg-orange-50 text-orange-700 text-xs font-bold hover:bg-orange-100"
                >
                  Admin Demo
                </button>
                <button
                  type="button"
                  onClick={() => setAuthForm({ ...authForm, email: "cliente@ferrestore.com", password: "Cliente123!" })}
                  className="py-2 px-3 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
                >
                  Cliente Demo
                </button>
              </div>
            </div>

            <div className="text-center text-xs text-slate-500">
              {authMode === "login" ? (
                <button onClick={() => setAuthMode("register")} className="font-bold text-orange-600 hover:underline">
                  ¿No tienes cuenta? Regístrate aquí
                </button>
              ) : (
                <button onClick={() => setAuthMode("login")} className="font-bold text-orange-600 hover:underline">
                  ¿Ya tienes cuenta? Inicia sesión
                </button>
              )}
            </div>
          </div>
        )}

        {/* ================= VISTA 5: PANEL ADMIN (CRUD) ================= */}
        {vista === "admin" && usuario?.rol === "admin" && (
          <AdminPanel
            categorias={categorias}
            productos={productos}
            currency={currency}
            onRefresh={cargarDatos}
            onNotify={notify}
          />
        )}
      </main>

      <footer className="bg-slate-950 text-slate-400 text-xs py-6 px-4 mt-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <div>
            <b className="text-white">FerreStore Global</b> — Proyecto Full-Stack ACA Ingeniería Web (React + Express + PostgreSQL + Cloud)
          </div>
          <div>API Docs disponibles en <code>/api-docs</code> (Swagger OpenAPI)</div>
        </div>
      </footer>
    </div>
  );
}
