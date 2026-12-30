const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../db");
const { JWT_SECRET } = require("../middleware/auth");

async function register(req, res, next) {
  try {
    const { nombre, email, password } = req.body;
    if (!nombre || !email || !password || password.length < 6) {
      return res.status(400).json({
        ok: false,
        error: "Nombre, correo válido y contraseña de mínimo 6 caracteres son obligatorios",
      });
    }
    const hash = await bcrypt.hash(password, 10);
    const r = await pool.query(
      "INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES ($1, $2, $3, 'cliente') RETURNING id, nombre, email, rol",
      [nombre.trim(), email.trim().toLowerCase(), hash]
    );
    const user = r.rows[0];
    const token = jwt.sign({ id: user.id, email: user.email, rol: user.rol, nombre: user.nombre }, JWT_SECRET, {
      expiresIn: "8h",
    });
    res.status(201).json({ ok: true, usuario: user, token });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ ok: false, error: "Debe enviar email y password" });
    }
    const r = await pool.query("SELECT * FROM usuarios WHERE email = $1", [email.trim().toLowerCase()]);
    if (!r.rows.length) {
      return res.status(401).json({ ok: false, error: "Credenciales inválidas" });
    }
    const u = r.rows[0];
    const valid = await bcrypt.compare(password, u.password_hash);
    if (!valid) {
      return res.status(401).json({ ok: false, error: "Credenciales inválidas" });
    }
    const token = jwt.sign({ id: u.id, email: u.email, rol: u.rol, nombre: u.nombre }, JWT_SECRET, {
      expiresIn: "8h",
    });
    res.json({
      ok: true,
      usuario: { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol },
      token,
    });
  } catch (err) {
    next(err);
  }
}

async function profile(req, res) {
  res.json({ ok: true, usuario: req.user });
}

module.exports = { register, login, profile };
