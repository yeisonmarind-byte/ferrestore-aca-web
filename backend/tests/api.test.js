const request = require("supertest");
const app = require("../src/app");
const { pool } = require("../src/db");
const { seed } = require("../src/seed");

let adminToken = "";
let clienteToken = "";
let createdProductId = null;

beforeAll(async () => {
  await seed();

  const adminLogin = await request(app)
    .post("/api/auth/login")
    .send({ email: "admin@ferrestore.com", password: "Admin123!" });
  adminToken = adminLogin.body.token;

  const clientLogin = await request(app)
    .post("/api/auth/login")
    .send({ email: "cliente@ferrestore.com", password: "Cliente123!" });
  clienteToken = clientLogin.body.token;
});

afterAll(async () => {
  if (createdProductId) {
    await pool.query("DELETE FROM productos WHERE id = $1", [createdProductId]).catch(() => {});
  }
  await pool.end();
});

describe("Suite de Validación QA — API REST FerreStore", () => {
  test("1. GET /api/health responde 200 y confirma conexión a PostgreSQL", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.base_datos).toBe("ferrestore_db");
  });

  test("2. GET /api/categorias y /api/productos retornan catálogo relacional", async () => {
    const catRes = await request(app).get("/api/categorias");
    expect(catRes.statusCode).toBe(200);
    expect(catRes.body.categorias.length).toBeGreaterThanOrEqual(6);

    const prodRes = await request(app).get("/api/productos");
    expect(prodRes.statusCode).toBe(200);
    expect(prodRes.body.productos.length).toBeGreaterThanOrEqual(8);
  });

  test("3. Seguridad HTTP 401 sin token y HTTP 403 si un cliente intenta crear producto", async () => {
    const noToken = await request(app).post("/api/productos").send({ nombre: "Prueba" });
    expect(noToken.statusCode).toBe(401);

    const asClient = await request(app)
      .post("/api/productos")
      .set("Authorization", `Bearer ${clienteToken}`)
      .send({
        sku: "TEST-403",
        nombre: "No permitido",
        descripcion: "Intento sin rol admin",
        precio: 10000,
        categoria_id: 1,
      });
    expect(asClient.statusCode).toBe(403);
  });

  test("4. Validación de esquema HTTP 400 ante precio negativo o datos incompletos", async () => {
    const res = await request(app)
      .post("/api/productos")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ sku: "BAD-01", nombre: "Inválido", descripcion: "Prueba", precio: -500, categoria_id: 1 });
    expect(res.statusCode).toBe(400);
    expect(res.body.ok).toBe(false);
  });

  test("5. CRUD completo de Producto (POST 201 -> GET 200 -> PUT 200 -> DELETE 200 -> GET 404)", async () => {
    const uniqueSku = "QA-" + Date.now().toString().slice(-6);
    const createRes = await request(app)
      .post("/api/productos")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        sku: uniqueSku,
        nombre: "Sierra Caladora QA Test",
        descripcion: "Producto creado por prueba automatizada Jest",
        precio: 185000,
        stock: 10,
        marca: "Bosch",
        categoria_id: 1,
      });
    expect(createRes.statusCode).toBe(201);
    createdProductId = createRes.body.producto.id;

    const getRes = await request(app).get(`/api/productos/${createdProductId}`);
    expect(getRes.statusCode).toBe(200);
    expect(getRes.body.producto.sku).toBe(uniqueSku);

    const putRes = await request(app)
      .put(`/api/productos/${createdProductId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ precio: 199000, stock: 12 });
    expect(putRes.statusCode).toBe(200);
    expect(Number(putRes.body.producto.precio)).toBe(199000);

    const delRes = await request(app)
      .delete(`/api/productos/${createdProductId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(delRes.statusCode).toBe(200);

    const notFound = await request(app).get(`/api/productos/${createdProductId}`);
    expect(notFound.statusCode).toBe(404);
    createdProductId = null;
  });

  test("6. Creación de pedido válido (201) y rechazo por stock insuficiente (400)", async () => {
    const prods = await request(app).get("/api/productos");
    const target = prods.body.productos[0];

    const badOrder = await request(app).post("/api/pedidos").send({
      cliente_nombre: "Prueba QA",
      cliente_email: "qa@ferrestore.com",
      cliente_telefono: "3001112233",
      direccion_envio: "Calle 1 # 2-3",
      ciudad: "Bogotá",
      items: [{ producto_id: target.id, cantidad: 99999 }],
    });
    expect(badOrder.statusCode).toBe(400);

    const okOrder = await request(app).post("/api/pedidos").send({
      cliente_nombre: "Prueba QA Exitosa",
      cliente_email: "qa@ferrestore.com",
      cliente_telefono: "3001112233",
      direccion_envio: "Calle 1 # 2-3",
      ciudad: "Medellín",
      items: [{ producto_id: target.id, cantidad: 1 }],
    });
    expect(okOrder.statusCode).toBe(201);
    expect(okOrder.body.pedido.numero_orden).toMatch(/^ORD-/);

    // Restaurar stock y limpiar pedido de prueba
    await pool.query("DELETE FROM pedidos WHERE id = $1", [okOrder.body.pedido.id]);
    await pool.query("UPDATE productos SET stock = stock + 1 WHERE id = $1", [target.id]);
  });
});
