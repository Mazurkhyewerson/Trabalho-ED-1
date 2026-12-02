// SERVIDOR: liga tudo. Serve o frontend e expõe o backend em /api.
require("dotenv").config();
const path = require("path"),
  express = require("express");
const api = require("../backend/routes/api");
const app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "20kb" }));
app.use("/api", api);
app.use(express.static(path.join(__dirname, "../frontend")));
const porta = process.env.PORT || 3000;
app.listen(porta, () =>
  console.log("Servidor rodando em http://localhost:" + porta),
);
