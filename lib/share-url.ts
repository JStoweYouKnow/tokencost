import type {
  CalculatorState,
  CompareCalculatorState,
  ImageCalculatorState,
  LlmCalculatorState,
  VideoCalculatorState,
} from "@/types/calculator-state";
import type { CalculatorTab, UpscaleFactor, VideoResolution } from "@/types";

const VALID_TABS: CalculatorTab[] = ["llm", "video", "image", "compare"];
const VALID_RES: VideoResolution[] = ["720", "1080", "4k"];
const VALID_SCALE: UpscaleFactor[] = [2, 4, 8, 16];

function parseIntParam(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : fallback;
}

function parseRes(value: string | null): VideoResolution {
  if (value && VALID_RES.includes(value as VideoResolution)) {
    return value as VideoResolution;
  }
  return "1080";
}

function parseScale(value: string | null): UpscaleFactor {
  const n = parseIntParam(value, 4);
  return VALID_SCALE.includes(n as UpscaleFactor) ? (n as UpscaleFactor) : 4;
}

export function parseCalculatorSearchParams(
  params: URLSearchParams,
): Partial<CalculatorState> & { budget?: number } {
  const tab = params.get("tab") as CalculatorTab | null;
  const budget = parseIntParam(params.get("budget"), 0) || undefined;
  const rpd = parseIntParam(params.get("rpd"), 0) || undefined;

  if (tab === "compare") {
    const models = (params.get("models") ?? params.get("model") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);
    const state: CompareCalculatorState = {
      tab: "compare",
      models,
      in: parseIntParam(params.get("in"), 10_000),
      out: parseIntParam(params.get("out"), 1_000),
    };
    if (rpd) state.rpd = rpd;
    return { ...state, budget };
  }

  if (tab === "video") {
    return {
      tab: "video",
      model: params.get("model") ?? "",
      sec: parseIntParam(params.get("sec"), 5),
      res: parseRes(params.get("res")),
      perDay: parseIntParam(params.get("perDay"), 10),
      budget,
    };
  }

  if (tab === "image") {
    return {
      tab: "image",
      model: params.get("model") ?? "",
      scale: parseScale(params.get("scale")),
      count: parseIntParam(params.get("count"), 20),
      runs: parseIntParam(params.get("runs"), 5),
      budget,
    };
  }

  // Default LLM (also when tab missing but model/in present)
  const llm: LlmCalculatorState = {
    tab: "llm",
    model: params.get("model") ?? "",
    in: parseIntParam(params.get("in"), 10_000),
    out: parseIntParam(params.get("out"), 1_000),
  };
  if (rpd) llm.rpd = rpd;
  return { ...llm, budget };
}

export function buildSearchParams(
  state: CalculatorState,
  extras?: { budget?: number },
): URLSearchParams {
  const params = new URLSearchParams();
  params.set("tab", state.tab);

  if (extras?.budget && extras.budget > 0) {
    params.set("budget", String(Math.round(extras.budget)));
  }

  if (state.tab === "llm") {
    if (state.model) params.set("model", state.model);
    params.set("in", String(state.in));
    params.set("out", String(state.out));
    if (state.rpd) params.set("rpd", String(state.rpd));
    return params;
  }

  if (state.tab === "compare") {
    if (state.models.length) params.set("models", state.models.join(","));
    params.set("in", String(state.in));
    params.set("out", String(state.out));
    if (state.rpd) params.set("rpd", String(state.rpd));
    return params;
  }

  if (state.tab === "video") {
    const s = state as VideoCalculatorState;
    if (s.model) params.set("model", s.model);
    params.set("sec", String(s.sec));
    params.set("res", s.res);
    params.set("perDay", String(s.perDay));
    return params;
  }

  const s = state as ImageCalculatorState;
  if (s.model) params.set("model", s.model);
  params.set("scale", String(s.scale));
  params.set("count", String(s.count));
  params.set("runs", String(s.runs));
  return params;
}

export function buildShareUrl(
  origin: string,
  pathname: string,
  state: CalculatorState,
  extras?: { budget?: number },
): string {
  const params = buildSearchParams(state, extras);
  return `${origin}${pathname}?${params.toString()}`;
}

export function pathnameForTab(tab: CalculatorTab): string {
  switch (tab) {
    case "compare":
      return "/compare";
    case "video":
      return "/video";
    case "image":
      return "/image";
    default:
      return "/llm";
  }
}

export function isCalculatorTab(value: string | null): value is CalculatorTab {
  return value !== null && VALID_TABS.includes(value as CalculatorTab);
}
