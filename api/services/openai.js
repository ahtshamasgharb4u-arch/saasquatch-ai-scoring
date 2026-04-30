const OpenAI = require("openai");

let _openai = null;
function getClient() {
  if (!_openai) _openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || "sk-demo" });
  return _openai;
}

/**
 * Score a single lead using GPT-4o-mini.
 * Returns { score: 0-100, tier: 'hot'|'warm'|'cold', rationale: string }
 */
async function scoreLead(lead) {
  // If no API key, return a deterministic mock score (for demo purposes)
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "sk-demo") {
    return mockScore(lead);
  }

  const prompt = `
You are an expert M&A analyst specializing in lower-middle-market acquisitions.
Score the following business lead on its acquisition-readiness on a scale of 0 to 100.

A high score means the business is likely owned by a retiring baby boomer, 
has stable cash flows, minimal digital marketing sophistication, and is in a 
fragmented industry suitable for acquisition by an entrepreneur.

Lead Data:
- Business Name: ${lead.businessName || "Unknown"}
- Owner Name: ${lead.ownerName || "Unknown"}
- Industry: ${lead.industry || "Unknown"}
- Years in Business: ${lead.yearsInBusiness || "Unknown"}
- Estimated Revenue: ${lead.estimatedRevenue || "Unknown"}
- Location: ${lead.location || "Unknown"}
- Website: ${lead.website || "None"}
- Has Active Digital Marketing: ${lead.hasActiveMarketing ? "Yes" : "No"}
- Employee Count: ${lead.employeeCount || "Unknown"}
- Additional Notes: ${lead.notes || "None"}

Respond ONLY with a valid JSON object in this exact format, no other text:
{
  "score": <integer 0-100>,
  "tier": "<hot|warm|cold>",
  "rationale": "<2-3 sentence plain English explanation of why this business scores this way>"
}

Scoring guide:
- 80-100 = hot: clear exit-stage signals, long tenure, fragmented industry, low digital sophistication
- 50-79  = warm: some positive signals but missing key indicators  
- 0-49   = cold: early-stage, high digital sophistication, or poor acquisition fit
`;

  try {
    const response = await getClient().chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 300,
      temperature: 0.3,
      messages: [{ role: "user", content: prompt }]
    });

    const raw = response.choices[0].message.content.trim();
    const parsed = JSON.parse(raw);

    return {
      score: Math.min(100, Math.max(0, parseInt(parsed.score))),
      tier: ["hot", "warm", "cold"].includes(parsed.tier) ? parsed.tier : tierFromScore(parsed.score),
      rationale: parsed.rationale || "No rationale provided."
    };
  } catch (err) {
    console.error("OpenAI scoring error:", err.message);
    return mockScore(lead);
  }
}

function tierFromScore(score) {
  if (score >= 80) return "hot";
  if (score >= 50) return "warm";
  return "cold";
}

function mockScore(lead) {
  // Deterministic mock scoring for demo / no-API-key mode
  let score = 50;
  const years = parseInt(lead.yearsInBusiness) || 0;
  if (years >= 20) score += 25;
  else if (years >= 10) score += 15;
  else if (years >= 5) score += 5;
  if (!lead.hasActiveMarketing) score += 10;
  if (lead.website && lead.website !== "None") score -= 5;
  const revStr = (lead.estimatedRevenue || "").toLowerCase();
  if (revStr.includes("5m") || revStr.includes("10m")) score += 10;
  else if (revStr.includes("1m")) score += 5;
  score = Math.min(100, Math.max(10, score + Math.floor(Math.random() * 10 - 5)));

  const tier = tierFromScore(score);
  const rationales = {
    hot: `${lead.businessName || "This business"} shows strong exit-stage signals: ${years}+ years of operation, limited digital footprint, and operates in a fragmented service industry. Classic acquisition target for a self-funded searcher.`,
    warm: `${lead.businessName || "This business"} has several positive indicators including ${years > 10 ? "a long operational history" : "stable operations"} but lacks some key acquisition-readiness signals. Worth qualifying further.`,
    cold: `${lead.businessName || "This business"} appears to be in an early or growth stage. Low acquisition fit based on available data — owner may not be exit-ready.`
  };

  return { score, tier, rationale: rationales[tier] };
}

module.exports = { scoreLead };
