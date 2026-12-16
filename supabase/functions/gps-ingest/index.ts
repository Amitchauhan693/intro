// GPS hardware ingest endpoint (Supabase Edge Function).
// Hardware trackers POST here with a shared secret header instead of accessing
// the database directly. The service-role key is used ONLY server-side here —
// never in frontend code or VITE_ variables.
//
// Deploy: supabase functions deploy gps-ingest
// Secrets:  supabase secrets set GPS_INGEST_SECRET=<long-random-secret>
// Payload:  { "device_id": "TRUCK-REG-OR-API-KEY", "latitude": 18.52, "longitude": 73.85, "speed_kmh": 42, "heading": 120 }
// Optional: "truck_id": "<uuid>", "driver_id": "<uuid>", "recorded_at": "ISO string"

import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-gps-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders });
  }

  const secret = Deno.env.get("GPS_INGEST_SECRET");
  const provided = req.headers.get("x-gps-secret") || "";
  const timingSafeEqual = (a: string, b: string) => {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
  };
  if (!secret || !timingSafeEqual(provided, secret)) {
    return Response.json({ error: "Unauthorized device" }, { status: 401, headers: corsHeaders });
  }

  let body: Record<string, unknown>;
  try { body = await req.json(); }
  catch { return Response.json({ error: "Invalid JSON" }, { status: 400, headers: corsHeaders }); }

  const latitude = Number(body.latitude);
  const longitude = Number(body.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) ||
      latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    return Response.json({ error: "Invalid latitude/longitude" }, { status: 422, headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const row = {
    truck_id: (body.truck_id as string) || null,
    driver_id: (body.driver_id as string) || null,
    latitude,
    longitude,
    speed: body.speed_kmh != null ? Number(body.speed_kmh) : null,
    heading: body.heading != null ? Number(body.heading) : null,
    recorded_at: typeof body.recorded_at === "string" ? body.recorded_at : new Date().toISOString(),
    source: "hardware",
    simulated: false,
  };

  const { data, error } = await supabase.from("locations").insert(row).select().single();
  if (error) return Response.json({ error: error.message }, { status: 500, headers: corsHeaders });
  return Response.json({ ok: true, location: data }, { headers: corsHeaders });
});
