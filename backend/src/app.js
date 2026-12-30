const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const swaggerUi = require("swagger-ui-express");
const apiRoutes = require("./routes/api");
const { swaggerSpec } = require("./swagger");
const { errorHandler } = require("./middleware/auth");

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(
  cors({
    origin: process.env.CORS_ORIGIN === "*" ? true : (process.env.CORS_ORIGIN || "*").split(","),
    credentials: true,
  })
);
app.use(express.json());

// Documentación interactiva Swagger / OpenAPI
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rutas RESTful principales
app.use("/api", apiRoutes);

// Manejo 404 para rutas desconocidas
app.use((_req, res) => {
  res.status(404).json({ ok: false, error: "Endpoint no encontrado" });
});

app.use(errorHandler);

module.exports = app;
