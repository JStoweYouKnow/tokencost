import type { VideoTool } from "@/types";

export const VIDEO_TOOLS: VideoTool[] = [
  {
    id: "luma-ray3-720",
    provider: "Luma AI",
    name: "Ray3 720p SDR",
    mode: "per_sec",
    cps: { "720": 0.064, "1080": 0.128, "4k": 0.256 },
    maxSec: 20,
    note: "Dream Machine credits: ~64 cr/sec at $0.001/cr · Max 20s per clip",
    plans: "Plus $24/mo (10K cr) · Pro $48/mo (30K cr) · API billed separately",
    pill: "$0.064/sec",
  },
  {
    id: "luma-ray314",
    provider: "Luma AI",
    name: "Ray3.14 1080p",
    mode: "per_sec",
    cps: { "720": 0.022, "1080": 0.033, "4k": 0.066 },
    maxSec: 20,
    note: "3× cheaper than Ray3 · Native 1080p · 4× faster generation · Best value on Luma",
    plans: "Same Dream Machine credit plans · Per-second pricing model",
    pill: "$0.033/sec",
  },
  {
    id: "luma-flash2",
    provider: "Luma AI",
    name: "Ray Flash 2 (budget)",
    mode: "per_sec",
    cps: { "720": 0.06, "1080": 0.09, "4k": 0.18 },
    maxSec: 9,
    note: "Budget/speed tier · Max 9s · Good for drafts and rapid iteration",
    plans: "Replicate API or Dream Machine web subscription",
    pill: "~$0.06/sec",
  },
  {
    id: "seedance-fast",
    provider: "ByteDance / Dreamina",
    name: "Seedance 2.0 Fast",
    mode: "per_sec",
    cps: { "720": 0.07, "1080": 0.09, "4k": 0.18 },
    maxSec: 10,
    note: "ByteDance model via Dreamina (int'l) · Includes audio + camera control · Max 10s",
    plans:
      "Official Volcengine API ~$0.14/sec · Dreamina $18/mo Standard · Atlas Cloud from $0.022/sec",
    pill: "$0.09/sec",
  },
  {
    id: "seedance-pro",
    provider: "ByteDance / Dreamina",
    name: "Seedance 2.0 Pro",
    mode: "per_sec",
    cps: { "720": 0.15, "1080": 0.247, "4k": 0.5 },
    maxSec: 10,
    note: "Premium cinematic output · 2K support · Audio synthesis included · Max 10s",
    plans: "Official Volcengine API · 400% surge in social engagement since late 2025",
    pill: "$0.247/sec",
  },
  {
    id: "higgsfield-starter",
    provider: "Higgsfield",
    name: "Starter Plan",
    mode: "credits",
    planCost: 15,
    crPerMonth: 200,
    costPerCr: 0.075,
    crPerVid: { "720": 4, "1080": 6, "4k": 12 },
    maxSec: 10,
    note: "200 credits/mo · ~33 Kling 3.0 basic vids · Sora 2 / Veo 3.1 cost 40–70 cr each",
    plans: "$15/mo annual · Top-ups ~$0.05/cr · Credits don't roll over",
    pill: "$15/mo · 200cr",
  },
  {
    id: "higgsfield-plus",
    provider: "Higgsfield",
    name: "Plus Plan",
    mode: "credits",
    planCost: 39,
    crPerMonth: 1000,
    costPerCr: 0.039,
    crPerVid: { "720": 4, "1080": 6, "4k": 12 },
    maxSec: 16,
    note: "1,000 credits/mo · Director mode · 365-day unlimited Soul V2 video model",
    plans: "$39/mo annual · Camera controls · 4 parallel generations",
    pill: "$39/mo · 1K cr",
  },
  {
    id: "higgsfield-ultra",
    provider: "Higgsfield",
    name: "Ultra Plan",
    mode: "credits",
    planCost: 99,
    crPerMonth: 3000,
    costPerCr: 0.033,
    crPerVid: { "720": 4, "1080": 6, "4k": 12 },
    maxSec: 16,
    note: "3,000 credits/mo · 60% cheaper per credit · Unlimited 1 video model of choice",
    plans: "$99/mo annual · Sora 2 / Veo 3.1 = 40–70 cr each · 8 parallel gens",
    pill: "$99/mo · 3K cr",
  },
];

export const DEFAULT_VIDEO_ID = "luma-ray3-720";

export function getVideoTool(id: string): VideoTool | undefined {
  return VIDEO_TOOLS.find((t) => t.id === id);
}

export function getDefaultVideoTool(): VideoTool {
  return getVideoTool(DEFAULT_VIDEO_ID) ?? VIDEO_TOOLS[0];
}
