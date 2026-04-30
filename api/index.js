require("dotenv").config();
const express = require("express");
const cors = require("cors");

const scoreRoutes  = require("./routes/score");
const leadsRoutes  = require("./routes/leads");
const exportRoutes = require("./routes/export");

const app = express();

app.use(cors());
app.use(express.json());

// ── Health check ──────────────────────────────────────────────
app.get("/", (req, res) => res.json({ status: "ok", service: "SaaSQuatch AI Scoring API" }));

// ── Routes ────────────────────────────────────────────────────
app.use("/api", scoreRoutes);
app.use("/api", leadsRoutes);
app.use("/api", exportRoutes);

// ── Error handler ─────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || "Internal server error" });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`✅  API running on http://localhost:${PORT}`));
