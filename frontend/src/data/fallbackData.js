export const FALLBACK_CATEGORIAS = [
  { id: 1, nombre: "Herramientas Eléctricas", slug: "herramientas-electricas", total_productos: 3 },
  { id: 2, nombre: "Herramientas Manuales", slug: "herramientas-manuales", total_productos: 3 },
  { id: 3, nombre: "Construcción y Obra", slug: "construccion-obra", total_productos: 2 },
  { id: 4, nombre: "Pinturas y Acabados", slug: "pinturas-acabados", total_productos: 1 },
  { id: 5, nombre: "Plomería y Tubería", slug: "plomeria-tuberia", total_productos: 1 },
  { id: 6, nombre: "Electricidad e Iluminación", slug: "electricidad-iluminacion", total_productos: 2 },
];

export const FALLBACK_PRODUCTOS = [
  {
    id: 1, sku: "FS-1001", nombre: "Taladro Percutor Inalámbrico 20V Brushless",
    descripcion: "Motor sin escobillas de alto torque (65 Nm), incluye 2 baterías de litio 2.0Ah, cargador rápido y maletín rígido.",
    precio: 389000, stock: 18, marca: "DeWalt", imagen_url: "/img/taladro.jpg",
    destacado: true, categoria_id: 1, categoria_nombre: "Herramientas Eléctricas",
  },
  {
    id: 2, sku: "FS-1002", nombre: 'Pulidora Angular Profesional 4-1/2" 900W',
    descripcion: "Velocidad de 11.000 RPM, empuñadura lateral antivibración y guarda protectora ajustable de cambio rápido.",
    precio: 245000, stock: 24, marca: "Bosch",
    imagen_url: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=800&q=80",
    destacado: true, categoria_id: 1, categoria_nombre: "Herramientas Eléctricas",
  },
  {
    id: 3, sku: "FS-2001", nombre: "Juego de Llaves Mixtas Milimétricas (12 Piezas)",
    descripcion: "Acero cromo-vanadio forjado con acabado satinado anticorrosivo. Medidas desde 8 mm hasta 19 mm.",
    precio: 134000, stock: 35, marca: "Stanley",
    imagen_url: "https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=800&q=80",
    destacado: true, categoria_id: 2, categoria_nombre: "Herramientas Manuales",
  },
  {
    id: 4, sku: "FS-2002", nombre: "Caja Completa de Herramientas Mecánicas 108 Piezas",
    descripcion: 'Set industrial con raches de 1/4" y 1/2", copas hexagonales, puntas Torx, extensiones y llaves Allen.',
    precio: 315000, stock: 14, marca: "Makita",
    imagen_url: "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=800&q=80",
    destacado: false, categoria_id: 2, categoria_nombre: "Herramientas Manuales",
  },
  {
    id: 5, sku: "FS-3001", nombre: "Cemento Gris Uso Estructural x 50 kg",
    descripcion: "Alta resistencia inicial y final para losas, columnas, vigas y mampostería estructural.",
    precio: 34900, stock: 210, marca: "Argos", imagen_url: "/img/cemento.jpg",
    destacado: false, categoria_id: 3, categoria_nombre: "Construcción y Obra",
  },
  {
    id: 6, sku: "FS-4001", nombre: "Vinilo Tipo 1 Lavable Blanco Puro (Cuñete 5 Gal)",
    descripcion: "Pintura acrílica arquitectónica de máximo cubrimiento y bajo olor para interiores y fachadas.",
    precio: 228000, stock: 22, marca: "Pintuco", imagen_url: "/img/pintura.jpg",
    destacado: true, categoria_id: 4, categoria_nombre: "Pinturas y Acabados",
  },
  {
    id: 7, sku: "FS-5001", nombre: 'Kit Grifería Monocontrol + Tubería PVC Sanitaria 4"',
    descripcion: "Acabado cromado de alta durabilidad con cartucho cerámico antigoteo y acoples flexibles incluidos.",
    precio: 169000, stock: 29, marca: "Grival / Pavco",
    imagen_url: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=800&q=80",
    destacado: false, categoria_id: 5, categoria_nombre: "Plomería y Tubería",
  },
  {
    id: 8, sku: "FS-6001", nombre: "Rollo Cable Eléctrico THHN Calibre 12 (100 Metros)",
    descripcion: "Conductor de cobre electrolítico 100 % certificado RETIE, aislamiento en PVC resistente al calor.",
    precio: 198000, stock: 40, marca: "Centelsa", imagen_url: "/img/cable.jpg",
    destacado: false, categoria_id: 6, categoria_nombre: "Electricidad e Iluminación",
  },
  {
    id: 9, sku: "FS-1003", nombre: "Rotomartillo SDS Plus 800W Uso Pesado",
    descripcion: "3 modos de operación (taladro, percutor y cincelador), energía de impacto 2.8 J y embrague de seguridad.",
    precio: 459000, stock: 11, marca: "Makita",
    imagen_url: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80",
    destacado: true, categoria_id: 1, categoria_nombre: "Herramientas Eléctricas",
  },
  {
    id: 10, sku: "FS-2003", nombre: "Metro Láser Digital 40m + Nivel de Burbuja",
    descripcion: "Medición de distancia, área, volumen y Pitágoras con precisión milimétrica (+/- 2 mm).",
    precio: 159000, stock: 26, marca: "Stanley",
    imagen_url: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80",
    destacado: false, categoria_id: 2, categoria_nombre: "Herramientas Manuales",
  },
  {
    id: 11, sku: "FS-3002", nombre: "Carretilla Reforzada Rueda Antipinchazo 100L",
    descripcion: "Platón en lámina calibre 18 anticorrosiva, chasis tubular de acero de alta resistencia para obra civil.",
    precio: 289000, stock: 9, marca: "Truper", imagen_url: "/img/carretilla.jpg",
    destacado: false, categoria_id: 3, categoria_nombre: "Construcción y Obra",
  },
  {
    id: 12, sku: "FS-6002", nombre: "Reflector LED Industrial 100W IP66 Exterior",
    descripcion: "Luz blanca fría 6500K de 9.000 lúmenes, carcasa en aluminio disipador resistente a lluvia y polvo.",
    precio: 89000, stock: 52, marca: "Philips", imagen_url: "/img/reflector.jpg",
    destacado: true, categoria_id: 6, categoria_nombre: "Electricidad e Iluminación",
  },
];

export const FALLBACK_PEDIDOS = [
  {
    id: 1,
    numero_orden: "ORD-100001",
    cliente_nombre: "Constructora El Roble S.A.S.",
    cliente_email: "compras@elroble.co",
    cliente_telefono: "3104567890",
    direccion_envio: "Calle 80 # 45-20",
    ciudad: "Bogotá",
    estado: "confirmado",
    total: 389000,
    items: [{ producto_id: 1, producto_nombre: "Taladro Percutor Inalámbrico 20V Brushless", cantidad: 1, subtotal: 389000 }],
  },
];
