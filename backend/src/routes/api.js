const express = require("express");
const { pool } = require("../db");
const { requireAuth, requireAdmin } = require("../middleware/auth");
const authCtrl = require("../controllers/authController");
const prodCtrl = require("../controllers/productosController");
const pedCtrl = require("../controllers/pedidosController");

const router = express.Router();

// Salud del sistema
router.get("/health", async (_req, res, next) => {
  try {
    const dbRes = await pool.query("SELECT NOW() AS hora_bd, current_database() AS bd");
    res.json({
      ok: true,
      servicio: "FerreStore API",
      estado: "operativo",
      base_datos: dbRes.rows[0].bd,
      hora_bd: dbRes.rows[0].hora_bd,
    });
  } catch (err) {
    next(err);
  }
});

// Autenticación
router.post("/auth/register", authCtrl.register);
router.post("/auth/login", authCtrl.login);
router.get("/auth/profile", requireAuth, authCtrl.profile);

// Categorías
router.get("/categorias", prodCtrl.listarCategorias);
router.post("/categorias", requireAuth, requireAdmin, prodCtrl.crearCategoria);

// Productos (CRUD completo)
router.get("/productos", prodCtrl.listarProductos);
router.get("/productos/:id", prodCtrl.obtenerProducto);
router.post("/productos", requireAuth, requireAdmin, prodCtrl.crearProducto);
router.put("/productos/:id", requireAuth, requireAdmin, prodCtrl.actualizarProducto);
router.delete("/productos/:id", requireAuth, requireAdmin, prodCtrl.eliminarProducto);

// Pedidos
router.get("/pedidos", requireAuth, requireAdmin, pedCtrl.listarPedidos);
router.get("/pedidos/rastrear/:orden", pedCtrl.rastrearPedido);
router.post("/pedidos", pedCtrl.crearPedido);
router.patch("/pedidos/:id/estado", requireAuth, requireAdmin, pedCtrl.actualizarEstadoPedido);

module.exports = router;
