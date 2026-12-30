const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const app = require("./app");

const PORT = Number(process.env.PORT || 4100);
app.listen(PORT, () => {
  console.log(`FerreStore Backend API corriendo en http://localhost:${PORT}`);
  console.log(`Documentacion Swagger disponible en http://localhost:${PORT}/api-docs`);
});
