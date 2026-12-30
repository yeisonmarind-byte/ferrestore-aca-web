const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "FerreStore API RESTful — ACA Ingeniería Web",
    version: "1.0.0",
    description:
      "API REST desacoplada para la plataforma global de ferretería FerreStore. Incluye autenticación JWT, CRUD completo sobre entidades relacionadas (categorías, productos, pedidos), validación de esquemas y control de códigos HTTP.",
  },
  servers: [{ url: "http://localhost:4100/api", description: "Servidor Local Express" }],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
  },
  paths: {
    "/health": {
      get: {
        summary: "Verificar estado de la API y conexión a PostgreSQL",
        responses: { 200: { description: "API y base de datos operativas" } },
      },
    },
    "/auth/login": {
      post: {
        summary: "Iniciar sesión y obtener token JWT",
        responses: {
          200: { description: "Autenticación exitosa" },
          401: { description: "Credenciales inválidas" },
        },
      },
    },
    "/auth/register": {
      post: {
        summary: "Registrar nuevo cliente",
        responses: { 201: { description: "Cliente creado" }, 400: { description: "Datos inválidos" } },
      },
    },
    "/categorias": {
      get: { summary: "Listar categorías de ferretería", responses: { 200: { description: "OK" } } },
      post: {
        summary: "Crear categoría (Admin)",
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: "Creada" }, 401: { description: "No autenticado" }, 403: { description: "Solo admin" } },
      },
    },
    "/productos": {
      get: { summary: "Listar y filtrar productos", responses: { 200: { description: "OK" } } },
      post: {
        summary: "Crear producto (Admin)",
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: "Producto creado" }, 400: { description: "Validación fallida" } },
      },
    },
    "/productos/{id}": {
      get: {
        summary: "Obtener detalle de un producto",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "OK" }, 404: { description: "No encontrado" } },
      },
      put: {
        summary: "Actualizar producto (Admin)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Actualizado" }, 404: { description: "No encontrado" } },
      },
      delete: {
        summary: "Eliminar producto (Admin)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Eliminado" }, 404: { description: "No encontrado" } },
      },
    },
    "/pedidos": {
      get: {
        summary: "Listar pedidos con detalle de productos (Admin)",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "OK" } },
      },
      post: {
        summary: "Registrar pedido y descontar stock transaccionalmente",
        responses: { 201: { description: "Pedido creado" }, 400: { description: "Stock insuficiente o datos inválidos" } },
      },
    },
    "/pedidos/{id}/estado": {
      patch: {
        summary: "Actualizar estado de un pedido (Admin)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Estado actualizado" }, 404: { description: "No encontrado" } },
      },
    },
  },
};

module.exports = { swaggerSpec };
