import type { ImageTool } from "@/types";

export const IMAGE_TOOLS: ImageTool[] = [
  {
    id: "magnific-pro",
    provider: "Magnific AI",
    name: "Pro Plan",
    planCost: 39,
    crPerMonth: 500,
    costPerCr: 0.078,
    crPerImg: { 2: 5, 4: 10, 8: 20, 16: 40 },
    note: "≈500 standard upscales/mo · No free trial · Credits expire each billing cycle · Up to 16×",
    plans: "$39/mo or $32.50/mo annual · ~$0.08 per 2K upscale · ~$0.16 per 4K upscale",
    pill: "$39/mo",
  },
  {
    id: "magnific-premium",
    provider: "Magnific AI",
    name: "Premium Plan",
    planCost: 99,
    crPerMonth: 1500,
    costPerCr: 0.066,
    crPerImg: { 2: 5, 4: 10, 8: 20, 16: 40 },
    note: "≈1,500 upscales/mo · Batch processing · Better value above 200 images/month",
    plans: "$99/mo or $82/mo annual · Inpainting + regeneration included",
    pill: "$99/mo",
  },
  {
    id: "magnific-business",
    provider: "Magnific AI",
    name: "Business Plan",
    planCost: 299,
    crPerMonth: 5000,
    costPerCr: 0.06,
    crPerImg: { 2: 5, 4: 10, 8: 20, 16: 40 },
    note: "≈5,000 upscales/mo · API via Freepik · Video call support · Best for studios",
    plans: "$299/mo or $249/mo annual · Freepik API programmatic access",
    pill: "$299/mo",
  },
  {
    id: "magnific-api",
    provider: "Magnific / Freepik",
    name: "API Pay-as-go",
    planCost: 0,
    crPerMonth: 0,
    costPerCr: 0,
    directPerImg: { 2: 0.08, 4: 0.16, 8: 0.32, 16: 0.64 },
    note: "No subscription required · Direct per-image billing · 2K ~$0.08 · 4K ~$0.16",
    plans: "Available via Freepik API · Creative Upscaler + Precision Upscaler endpoints",
    pill: "$0.08–0.64/img",
  },
];

export const DEFAULT_IMAGE_ID = "magnific-pro";

export function getImageTool(id: string): ImageTool | undefined {
  return IMAGE_TOOLS.find((t) => t.id === id);
}

export function getDefaultImageTool(): ImageTool {
  return getImageTool(DEFAULT_IMAGE_ID) ?? IMAGE_TOOLS[0];
}
