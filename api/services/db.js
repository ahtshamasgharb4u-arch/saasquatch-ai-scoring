/**
 * Database service — Supabase Postgres if configured, else in-memory store.
 */

let supabase = null;
const memStore = [];
let idCounter = 1;

function getClient() {
  if (supabase) return supabase;
  if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
    try {
      const { createClient } = require("@supabase/supabase-js");
      supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
      console.log("✅  Supabase connected");
    } catch (e) {
      console.warn("⚠️  Supabase failed, using in-memory store:", e.message);
    }
  } else {
    console.log("ℹ️  No Supabase credentials — using in-memory store");
  }
  return supabase;
}

async function saveLead(lead, scoreResult) {
  const db = getClient();
  const record = {
    domain: extractDomain(lead.website),
    business: lead,
    score: scoreResult.score,
    tier: scoreResult.tier,
    rationale: scoreResult.rationale,
    created_at: new Date().toISOString()
  };

  if (db) {
    const { data, error } = await db.from("scored_leads").insert(record).select().single();
    if (error) throw error;
    return data;
  }

  const stored = { id: String(idCounter++), ...record };
  memStore.push(stored);
  return stored;
}

async function getLeads({ minScore = 0, tier, limit = 50, offset = 0 } = {}) {
  const db = getClient();

  if (db) {
    let query = db
      .from("scored_leads")
      .select("*")
      .gte("score", minScore)
      .order("score", { ascending: false })
      .range(offset, offset + limit - 1);
    if (tier) query = query.eq("tier", tier);
    const { data, error } = await query;
    if (error) throw error;
    return data;
  }

  let results = [...memStore].filter(r => r.score >= minScore);
  if (tier) results = results.filter(r => r.tier === tier);
  results.sort((a, b) => b.score - a.score);
  return results.slice(offset, offset + limit);
}

async function getLeadByDomain(domain) {
  const db = getClient();
  if (db) {
    const { data } = await db
      .from("scored_leads")
      .select("*")
      .eq("domain", domain)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();
    return data;
  }
  return memStore.filter(r => r.domain === domain).sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0] || null;
}

async function getLeadsByIds(ids) {
  const db = getClient();
  if (db) {
    const { data } = await db.from("scored_leads").select("*").in("id", ids);
    return data || [];
  }
  return memStore.filter(r => ids.includes(r.id));
}

function extractDomain(website) {
  if (!website) return "unknown";
  try { return new URL(website.startsWith("http") ? website : "https://" + website).hostname.replace("www.", ""); }
  catch { return website.replace(/^www\./, "").split("/")[0]; }
}

module.exports = { saveLead, getLeads, getLeadByDomain, getLeadsByIds };
