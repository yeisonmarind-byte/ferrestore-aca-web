const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "ferrestore_jwt_secret_aca_web_2026";

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) {
    return res.status(401).json({
      ok: false,
      error: "Token de autenticación requerido (Authorization: Bearer <token>)",
    });
  }
  const token = header.slice(7).trim();
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (_err) {
    return res.status(401).json({ ok: false, error: "Token inválido o expirado" });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.rol !== "admin") {
    return res.status(403).json({
      ok: false,
      error: "Acceso denegado: se requieren privilegios de administrador",
    });
  }
  next();
}

function errorHandler(err, _req, res, _next) {
  console.error("[API ERROR]", err);
  if (err.code === "23505") {
    return res.status(400).json({ ok: false, error: "Registro duplicado: ya existe un elemento con ese identificador" });
  }
  if (err.code === "23503") {
    return res.status(400).json({ ok: false, error: "Referencia inválida o registro asociado a pedidos existentes" });
  }
  const status = err.status || 500;
  res.status(status).json({
    ok: false,
    error: status === 500 ? "Error interno del servidor" : err.message,
  });
}

module.exports = { JWT_SECRET, requireAuth, requireAdmin, errorHandler };
