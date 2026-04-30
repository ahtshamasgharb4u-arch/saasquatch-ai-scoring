const express = require("express");
const router  = express.Router();
const { scoreLead } = require("../services/openai");
const cache  = require("../services/cache");
const db     = require("../services/db");

/**
 * POST /api/score-leads
 * Body: { leads: LeadObject[] }
 */
router.post("/score-leads", async (req, res, next) => {
  try {
    const { leads } = req.body;
    if (!Array.isArray(leads) || leads.length === 0) {
      return res.status(400).json({ error: "leads must be a non-empty array" });
    }
    if (leads.length > 100) {
      return res.status(400).json({ error: "Max 100 leads per request" });
    }

    const results = await Promise.all(
      leads.map(async (lead) => {
        const domain = extractDomain(lead.website);
        const cacheKey = `score:${domain}`;

        // 1. Check cache
        const cached = await cache.get(cacheKey);
        if (cached) return { domain, ...cached, cached: true };

        // 2. Score with AI
        const scoreResult = await scoreLead(lead);

        // 3. Save to DB
        let saved;
        try { saved = await db.saveLead(lead, scoreResult); } catch (e) { console.warn("DB save failed:", e.message); }

        // 4. Cache result
        await cache.set(cacheKey, scoreResult);

        return {
          id: saved?.id,
          domain,
          businessName: lead.businessName,
          ownerName: lead.ownerName,
          industry: lead.industry,
          location: lead.location,
          yearsInBusiness: lead.yearsInBusiness,
          estimatedRevenue: lead.estimatedRevenue,
          website: lead.website,
          ...scoreResult,
          cached: false
        };
      })
    );

    res.json({ results, total: results.length });
  } catch (err) {
    next(err);
  }
});

function extractDomain(website) {
  if (!website) return "unknown-" + Date.now();
  try { return new URL(website.startsWith("http") ? website : "https://" + website).hostname.replace("www.", ""); }
  catch { return website.replace(/^www\./, "").split("/")[0] || "unknown"; }
}

module.exports = router;
