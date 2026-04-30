const express = require("express");
const router  = express.Router();
const { Parser } = require("json2csv");
const db = require("../services/db");
const axios = require("axios");

// POST /api/export
router.post("/export", async (req, res, next) => {
  try {
    const { leadIds, webhookUrl, minScore, tier } = req.body;

    let leads;
    if (leadIds && Array.isArray(leadIds) && leadIds.length > 0) {
      leads = await db.getLeadsByIds(leadIds);
    } else {
      leads = await db.getLeads({ minScore: minScore || 0, tier, limit: 500 });
    }

    if (!leads || leads.length === 0) {
      return res.status(404).json({ error: "No leads found for export" });
    }

    // Flatten for CSV
    const rows = leads.map(l => ({
      id: l.id,
      domain: l.domain,
      businessName: l.business?.businessName || "",
      ownerName: l.business?.ownerName || "",
      industry: l.business?.industry || "",
      location: l.business?.location || "",
      yearsInBusiness: l.business?.yearsInBusiness || "",
      estimatedRevenue: l.business?.estimatedRevenue || "",
      website: l.business?.website || "",
      score: l.score,
      tier: l.tier,
      rationale: l.rationale,
      scoredAt: l.created_at
    }));

    // Fire webhook if provided
    if (webhookUrl) {
      try {
        await axios.post(webhookUrl, { leads: rows }, { timeout: 5000 });
      } catch (e) {
        console.warn("Webhook failed:", e.message);
      }
    }

    const fields = ["id","businessName","ownerName","industry","location",
                    "yearsInBusiness","estimatedRevenue","website","domain",
                    "score","tier","rationale","scoredAt"];
    const parser = new Parser({ fields });
    const csv = parser.parse(rows);

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="scored-leads-${Date.now()}.csv"`);
    res.send(csv);
  } catch (err) { next(err); }
});

module.exports = router;
