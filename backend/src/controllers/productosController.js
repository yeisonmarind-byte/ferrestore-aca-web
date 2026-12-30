const { pool } = require("../db");

// Categorías
async function listarCategorias(_req, res, next) {
  try {
    const r = await pool.query(`
      SELECT c.*, COUNT(p.id)::int AS total_productos
      FROM categorias c
      LEFT JOIN productos p ON p.categoria_id = c.id
      GROUP BY c.id
      ORDER BY c.id ASC
    `);
    res.json({ ok: true, categorias: r.rows });
  } catch (err) {
    next(err);
  }
}

async function crearCategoria(req, res, next) {
  try {
    const { nombre, slug, descripcion, icono } = req.body;
    if (!nombre || !slug) {
      return res.status(400).json({ ok: false, error: "Nombre y slug son obligatorios" });
    }
    const r = await pool.query(
      "INSERT INTO categorias (nombre, slug, descripcion, icono) VALUES ($1, $2, $3, $4) RETURNING *",
      [nombre.trim(), slug.trim().toLowerCase(), descripcion || "", icono || "wrench"]
    );
    res.status(201).json({ ok: true, categoria: r.rows[0] });
  } catch (err) {
    next(err);
  }
}

// Productos (CRUD completo)
async function listarProductos(req, res, next) {
  try {
    const { categoria_id, q, destacado } = req.query;
    const params = [];
    const where = [];
    if (categoria_id) {
      params.push(Number(categoria_id));
      where.push(`p.categoria_id = $${params.length}`);
    }
    if (q) {
      params.push(`%${q.trim()}%`);
      where.push(`(p.nombre ILIKE $${params.length} OR p.marca ILIKE $${params.length} OR p.sku ILIKE $${params.length})`);
    }
    if (destacado === "true") {
      where.push("p.destacado = TRUE");
    }
    const sql = `
      SELECT p.*, c.nombre AS categoria_nombre, c.slug AS categoria_slug
      FROM productos p
      JOIN categorias c ON c.id = p.categoria_id
      ${where.length ? "WHERE " + where.join(" AND ") : ""}
      ORDER BY p.destacado DESC, p.id ASC
    `;
    const r = await pool.query(sql, params);
    res.json({ ok: true, total: r.rows.length, productos: r.rows });
  } catch (err) {
    next(err);
  }
}

async function obtenerProducto(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ ok: false, error: "ID de producto inválido" });
    }
    const r = await pool.query(
      `SELECT p.*, c.nombre AS categoria_nombre, c.slug AS categoria_slug
       FROM productos p JOIN categorias c ON c.id = p.categoria_id
       WHERE p.id = $1`,
      [id]
    );
    if (!r.rows.length) {
      return res.status(404).json({ ok: false, error: "Producto no encontrado" });
    }
    res.json({ ok: true, producto: r.rows[0] });
  } catch (err) {
    next(err);
  }
}

async function crearProducto(req, res, next) {
  try {
    const { sku, nombre, descripcion, precio, stock, marca, imagen_url, destacado, categoria_id } = req.body;
    if (!sku || !nombre || !descripcion || precio == null || Number(precio) <= 0 || !categoria_id) {
      return res.status(400).json({
        ok: false,
        error: "sku, nombre, descripcion, precio (> 0) y categoria_id son obligatorios",
      });
    }
    const r = await pool.query(
      `INSERT INTO productos (sku, nombre, descripcion, precio, stock, marca, imagen_url, destacado, categoria_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [
        sku.trim().toUpperCase(),
        nombre.trim(),
        descripcion.trim(),
        Number(precio),
        Number(stock ?? 0),
        (marca || "Genérica").trim(),
        imagen_url || "",
        Boolean(destacado),
        Number(categoria_id),
      ]
    );
    res.status(201).json({ ok: true, producto: r.rows[0] });
  } catch (err) {
    next(err);
  }
}

async function actualizarProducto(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ ok: false, error: "ID inválido" });
    }
    const { nombre, descripcion, precio, stock, marca, imagen_url, destacado, categoria_id } = req.body;
    if (precio != null && Number(precio) <= 0) {
      return res.status(400).json({ ok: false, error: "El precio debe ser mayor que 0" });
    }
    if (stock != null && Number(stock) < 0) {
      return res.status(400).json({ ok: false, error: "El stock no puede ser negativo" });
    }

    const r = await pool.query(
      `UPDATE productos SET
        nombre = COALESCE($1, nombre),
        descripcion = COALESCE($2, descripcion),
        precio = COALESCE($3, precio),
        stock = COALESCE($4, stock),
        marca = COALESCE($5, marca),
        imagen_url = COALESCE($6, imagen_url),
        destacado = COALESCE($7, destacado),
        categoria_id = COALESCE($8, categoria_id),
        actualizado_en = CURRENT_TIMESTAMP
       WHERE id = $9 RETURNING *`,
      [nombre, descripcion, precio, stock, marca, imagen_url, destacado, categoria_id, id]
    );
    if (!r.rows.length) {
      return res.status(404).json({ ok: false, error: "Producto no encontrado" });
    }
    res.json({ ok: true, producto: r.rows[0] });
  } catch (err) {
    next(err);
  }
}

async function eliminarProducto(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ ok: false, error: "ID inválido" });
    }
    const r = await pool.query("DELETE FROM productos WHERE id = $1 RETURNING id, sku, nombre", [id]);
    if (!r.rows.length) {
      return res.status(404).json({ ok: false, error: "Producto no encontrado" });
    }
    res.json({ ok: true, eliminado: r.rows[0] });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listarCategorias,
  crearCategoria,
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
};
