import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

webpush.setVapidDetails(Deno.env.get("VAPID_SUBJECT")!, Deno.env.get("VAPID_PUBLIC_KEY")!, Deno.env.get("VAPID_PRIVATE_KEY")!);
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const OFFSETS = [5, 3, 1];

const hm = (min: number) => {
  const m = ((min % 1440) + 1440) % 1440;
  return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
};

Deno.serve(async () => {
  const { data, error } = await sb.from("reminders").select("*").eq("active", true);
  if (error) return new Response(error.message, { status: 500 });
  const now = new Date();
  let sent = 0;
  for (const r of data ?? []) {
    const nowHM = new Intl.DateTimeFormat("en-GB", { timeZone: r.tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now);
    const [h, m] = String(r.remind_time).split(":").map(Number);
    for (const off of OFFSETS) {
      if (hm(h * 60 + m - off) !== nowHM) continue;
      const payload = JSON.stringify({
        title: `🕯 ${off} menit lagi · ${r.title}`,
        body: `Novena hari ke-${r.current_day} dimulai pukul ${hm(h * 60 + m)}. Siapkan hati untuk berdoa.`,
        tag: `nv-${r.novena_id}-${off}`,
      });
      try { await webpush.sendNotification(r.subscription, payload); sent++; }
      catch (e) { if (e.statusCode === 404 || e.statusCode === 410) await sb.from("reminders").delete().eq("id", r.id); }
    }
  }
  return new Response(JSON.stringify({ sent }), { headers: { "Content-Type": "application/json" } });
});
