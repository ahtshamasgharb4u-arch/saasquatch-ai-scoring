const express = require("express");
const router = express.Router();
const db = require("../services/db");

// GET /api/leads?minScore=70&tier=hot&limit=50&offset=0
router.get("/leads", async (req, res, next) => {
  try {
    const minScore = parseInt(req.query.minScore) || 0;
    const limit    = Math.min(parseInt(req.query.limit) || 50, 200);
    const offset   = parseInt(req.query.offset) || 0;
    const tier     = req.query.tier || null;

    const leads = await db.getLeads({ minScore, tier, limit, offset });
    res.json({ leads, total: leads.length });
  } catch (err) { next(err); }
});

// GET /api/leads/:domain
router.get("/leads/:domain", async (req, res, next) => {
  try {
    const lead = await db.getLeadByDomain(req.params.domain);
    if (!lead) return res.status(404).json({ error: "Lead not found" });
    res.json(lead);
  } catch (err) { next(err); }
});

module.exports = router;
