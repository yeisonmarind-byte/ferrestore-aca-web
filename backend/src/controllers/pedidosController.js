const { pool } = require("../db");

async function listarPedidos(_req, res, next) {
  try {
    const r = await pool.query(`
      SELECT p.*,
        COALESCE(
          json_agg(
            json_build_object(
              'producto_id', dp.producto_id,
              'producto_nombre', pr.nombre,
              'cantidad', dp.cantidad,
              'precio_unitario', dp.precio_unitario,
              'subtotal', dp.subtotal
            )
          ) FILTER (WHERE dp.id IS NOT NULL), '[]'
        ) AS items
      FROM pedidos p
      LEFT JOIN detalle_pedidos dp ON dp.pedido_id = p.id
      LEFT JOIN productos pr ON pr.id = dp.producto_id
      GROUP BY p.id
      ORDER BY p.id DESC
    `);
    res.json({ ok: true, pedidos: r.rows });
  } catch (err) {
    next(err);
  }
}

async function crearPedido(req, res, next) {
  const client = await pool.connect();
  try {
    const { cliente_nombre, cliente_email, cliente_telefono, direccion_envio, ciudad, items } = req.body;
    if (!cliente_nombre || !cliente_email || !cliente_telefono || !direccion_envio || !Array.isArray(items) || !items.length) {
      return res.status(400).json({
        ok: false,
        error: "Datos de envío completos e items (al menos 1 producto) son obligatorios",
      });
    }

    await client.query("BEGIN");
    let total = 0;
    const detalles = [];

    for (const item of items) {
      const prodRes = await client.query("SELECT id, nombre, precio, stock FROM productos WHERE id = $1 FOR UPDATE", [
        Number(item.producto_id),
      ]);
      if (!prodRes.rows.length) {
        await client.query("ROLLBACK");
        return res.status(404).json({ ok: false, error: `Producto ${item.producto_id} no existe` });
      }
      const prod = prodRes.rows[0];
      const cant = Number(item.cantidad);
      if (!Number.isInteger(cant) || cant <= 0) {
        await client.query("ROLLBACK");
        return res.status(400).json({ ok: false, error: "La cantidad debe ser un entero positivo" });
      }
      if (prod.stock < cant) {
        await client.query("ROLLBACK");
        return res.status(400).json({
          ok: false,
          error: `Stock insuficiente para ${prod.nombre} (disponible: ${prod.stock})`,
        });
      }
      const subtotal = Number(prod.precio) * cant;
      total += subtotal;
      detalles.push({ producto_id: prod.id, cantidad: cant, precio_unitario: Number(prod.precio), subtotal });
      await client.query("UPDATE productos SET stock = stock - $1 WHERE id = $2", [cant, prod.id]);
    }

    const numeroOrden = "ORD-" + Date.now().toString().slice(-6) + "-" + Math.floor(10 + Math.random() * 89);
    const pedRes = await client.query(
      `INSERT INTO pedidos (numero_orden, cliente_nombre, cliente_email, cliente_telefono, direccion_envio, ciudad, total)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [numeroOrden, cliente_nombre.trim(), cliente_email.trim(), cliente_telefono.trim(), direccion_envio.trim(), (ciudad || "Bogotá").trim(), total]
    );
    const pedido = pedRes.rows[0];

    for (const det of detalles) {
      await client.query(
        `INSERT INTO detalle_pedidos (pedido_id, producto_id, cantidad, precio_unitario, subtotal)
         VALUES ($1, $2, $3, $4, $5)`,
        [pedido.id, det.producto_id, det.cantidad, det.precio_unitario, det.subtotal]
      );
    }

    await client.query("COMMIT");
    res.status(201).json({ ok: true, pedido, items: detalles });
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    next(err);
  } finally {
    client.release();
  }
}

async function actualizarEstadoPedido(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { estado } = req.body;
    const validos = ["pendiente", "confirmado", "despachado", "entregado", "cancelado"];
    if (!validos.includes(estado)) {
      return res.status(400).json({ ok: false, error: `Estado inválido. Valores permitidos: ${validos.join(", ")}` });
    }
    const r = await pool.query("UPDATE pedidos SET estado = $1 WHERE id = $2 RETURNING *", [estado, id]);
    if (!r.rows.length) {
      return res.status(404).json({ ok: false, error: "Pedido no encontrado" });
    }
    res.json({ ok: true, pedido: r.rows[0] });
  } catch (err) {
    next(err);
  }
}

async function rastrearPedido(req, res, next) {
  try {
    const orden = (req.params.orden || "").trim().toUpperCase();
    if (!orden) {
      return res.status(400).json({ ok: false, error: "Número de orden requerido" });
    }
    const r = await pool.query(
      `SELECT p.numero_orden, p.cliente_nombre, p.ciudad, p.estado, p.total, p.creado_en,
        COALESCE(
          json_agg(
            json_build_object(
              'producto_nombre', pr.nombre,
              'cantidad', dp.cantidad,
              'subtotal', dp.subtotal
            )
          ) FILTER (WHERE dp.id IS NOT NULL), '[]'
        ) AS items
       FROM pedidos p
       LEFT JOIN detalle_pedidos dp ON dp.pedido_id = p.id
       LEFT JOIN productos pr ON pr.id = dp.producto_id
       WHERE UPPER(p.numero_orden) = $1
       GROUP BY p.id`,
      [orden]
    );
    if (!r.rows.length) {
      return res.status(404).json({ ok: false, error: `No existe la orden ${orden}` });
    }
    res.json({ ok: true, pedido: r.rows[0] });
  } catch (err) {
    next(err);
  }
}

module.exports = { listarPedidos, crearPedido, actualizarEstadoPedido, rastrearPedido };
