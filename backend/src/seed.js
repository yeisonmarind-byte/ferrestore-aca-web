const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const { pool } = require("./db");

async function seed() {
  const schemaPath = path.join(__dirname, "../sql/schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf-8");
  await pool.query(schemaSql);

  // 1. Usuarios iniciales (Admin y Cliente de prueba)
  const adminHash = await bcrypt.hash("Admin123!", 10);
  const clientHash = await bcrypt.hash("Cliente123!", 10);

  await pool.query(
    `INSERT INTO usuarios (nombre, email, password_hash, rol)
     VALUES
       ('Administrador FerreStore', 'admin@ferrestore.com', $1, 'admin'),
       ('Carlos Pérez', 'cliente@ferrestore.com', $2, 'cliente')
     ON CONFLICT (email) DO NOTHING`,
    [adminHash, clientHash]
  );

  // 2. Categorías de ferretería
  const categorias = [
    ["Herramientas Eléctricas", "herramientas-electricas", "Taladros, pulidoras, sierras y rotomartillos profesionales.", "zap"],
    ["Herramientas Manuales", "herramientas-manuales", "Llaves, destornilladores, martillos y alicates de alta resistencia.", "wrench"],
    ["Construcción y Obra", "construccion-obra", "Cementos, morteros, mallas y materiales estructurales.", "hammer"],
    ["Pinturas y Acabados", "pinturas-acabados", "Vinilos, esmaltes, brochas y rodillos de uso profesional.", "paintbrush"],
    ["Plomería y Tubería", "plomeria-tuberia", "Tubería PVC, grifería, válvulas y accesorios hidráulicos.", "droplets"],
    ["Electricidad e Iluminación", "electricidad-iluminacion", "Cableado certificado, brekers, tomas y reflectores LED.", "lightbulb"],
  ];

  for (const [nombre, slug, desc, icono] of categorias) {
    await pool.query(
      `INSERT INTO categorias (nombre, slug, descripcion, icono)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (slug) DO NOTHING`,
      [nombre, slug, desc, icono]
    );
  }

  const catRows = await pool.query("SELECT id, slug FROM categorias");
  const catMap = Object.fromEntries(catRows.rows.map((r) => [r.slug, r.id]));

  // 3. Productos profesionales de Ferretería
  const productos = [
    [
      "FS-1001",
      "Taladro Percutor Inalámbrico 20V Brushless",
      "Motor sin escobillas de alto torque (65 Nm), incluye 2 baterías de litio 2.0Ah, cargador rápido y maletín rígido.",
      389000, 18, "DeWalt", "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80", true,
      catMap["herramientas-electricas"]
    ],
    [
      "FS-1002",
      "Pulidora Angular Profesional 4-1/2\" 900W",
      "Velocidad de 11.000 RPM, empuñadura lateral antivibración y guarda protectora ajustable de cambio rápido.",
      245000, 24, "Bosch", "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=800&q=80", true,
      catMap["herramientas-electricas"]
    ],
    [
      "FS-2001",
      "Juego de Llaves Mixtas Milimétricas (12 Piezas)",
      "Acero cromo-vanadio forjado con acabado satinado anticorrosivo. Medidas desde 8 mm hasta 19 mm en estuche organizador.",
      134000, 35, "Stanley", "https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=800&q=80", true,
      catMap["herramientas-manuales"]
    ],
    [
      "FS-2002",
      "Caja Completa de Herramientas Mecánicas 108 Piezas",
      "Set industrial con raches de 1/4\" y 1/2\", copas hexagonales, puntas Torx, extensiones y llaves Allen.",
      315000, 14, "Makita", "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=800&q=80", false,
      catMap["herramientas-manuales"]
    ],
    [
      "FS-3001",
      "Cemento Gris Uso Estructural x 50 kg",
      "Alta resistencia inicial y final para losas, columnas, vigas y mampostería estructural.",
      34900, 210, "Argos", "https://images.unsplash.com/photo-1518709766631-a6a7f45921c3?auto=format&fit=crop&w=800&q=80", false,
      catMap["construccion-obra"]
    ],
    [
      "FS-4001",
      "Vinilo Tipo 1 Lavable Blanco Puro (Cuñete 5 Gal)",
      "Pintura acrílica arquitectónica de máximo cubrimiento y bajo olor para interiores y fachadas.",
      228000, 22, "Pintuco", "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=800&q=80", true,
      catMap["pinturas-acabados"]
    ],
    [
      "FS-5001",
      "Kit Grifería Monocontrol + Tubería PVC Sanitaria 4\"",
      "Acabado cromado de alta durabilidad con cartucho cerámico antigoteo y acoples flexibles incluidos.",
      169000, 29, "Grival / Pavco", "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=800&q=80", false,
      catMap["plomeria-tuberia"]
    ],
    [
      "FS-6001",
      "Rollo Cable Eléctrico THHN Calibre 12 (100 Metros)",
      "Conductor de cobre electrolítico 100 % certificado RETIE, aislamiento en PVC + chaqueta de nylon resistente al calor.",
      198000, 40, "Centelsa", "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?auto=format&fit=crop&w=800&q=80", false,
      catMap["electricidad-iluminacion"]
    ],
    [
      "FS-1003",
      "Rotomartillo SDS Plus 800W Uso Pesado",
      "3 modos de operación (taladro, percutor y cincelador), energía de impacto 2.8 J y embrague de seguridad.",
      459000, 11, "Makita", "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80", true,
      catMap["herramientas-electricas"]
    ],
    [
      "FS-2003",
      "Metro Láser Digital 40m + Nivel de Burbuja",
      "Medición de distancia, área, volumen y Pitágoras con precisión milimétrica (+/- 2 mm) y pantalla retroiluminada.",
      159000, 26, "Stanley", "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80", false,
      catMap["herramientas-manuales"]
    ],
    [
      "FS-3002",
      "Carretilla Reforzada Rueda Antipinchazo 100L",
      "Platón en lámina calibre 18 anticorrosiva, chasis tubular de acero de alta resistencia para obra civil.",
      289000, 9, "Truper", "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80", false,
      catMap["construccion-obra"]
    ],
    [
      "FS-6002",
      "Reflector LED Industrial 100W IP66 Exterior",
      "Luz blanca fría 6500K de 9.000 lúmenes, carcasa en aluminio disipador resistente a lluvia y polvo.",
      89000, 52, "Philips", "https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?auto=format&fit=crop&w=800&q=80", true,
      catMap["electricidad-iluminacion"]
    ],
  ];

  for (const p of productos) {
    await pool.query(
      `INSERT INTO productos (sku, nombre, descripcion, precio, stock, marca, imagen_url, destacado, categoria_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (sku) DO NOTHING`,
      p
    );
  }

  // 4. Pedido de muestra si no hay ninguno
  const pedCount = await pool.query("SELECT COUNT(*)::int AS c FROM pedidos");
  if (pedCount.rows[0].c === 0) {
    const firstProd = await pool.query("SELECT id, precio FROM productos WHERE sku = 'FS-1001'");
    if (firstProd.rows.length) {
      const pr = firstProd.rows[0];
      const ped = await pool.query(
        `INSERT INTO pedidos (numero_orden, cliente_nombre, cliente_email, cliente_telefono, direccion_envio, ciudad, estado, total)
         VALUES ('ORD-100001', 'Constructora El Roble S.A.S.', 'compras@elroble.co', '3104567890', 'Calle 80 # 45-20', 'Bogotá', 'confirmado', $1)
         RETURNING id`,
        [pr.precio]
      );
      await pool.query(
        `INSERT INTO detalle_pedidos (pedido_id, producto_id, cantidad, precio_unitario, subtotal)
         VALUES ($1, $2, 1, $3, $3)`,
        [ped.rows[0].id, pr.id, pr.precio]
      );
    }
  }

  console.log("Seed completado: usuarios, 6 categorias, 8 productos y 1 pedido inicial.");
}

if (require.main === module) {
  seed()
    .then(() => process.exit(0))
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}

module.exports = { seed };
