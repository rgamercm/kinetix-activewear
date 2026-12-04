import { DEFAULT_REF_RATE_VES, round2 } from "./pricing";

export interface BcvRateInfo {
  tasaVes: number;
  fuente: string;
  fechaActualizacion: string;
  esEnVivo: boolean;
}

interface CachedBcv {
  data: BcvRateInfo;
  fetchedAtMs: number;
  dayKey: string;
}

const TTL_MS = 1000 * 60 * 60; // Revalida cada hora y ante cambio de día

const globalCache = globalThis as unknown as {
  __kinetixBcvCache?: CachedBcv;
};

function getVenezuelaDayKey(): string {
  // UTC-4 Venezuela
  const veDate = new Date(Date.now() - 4 * 60 * 60 * 1000);
  return veDate.toISOString().slice(0, 10);
}

async function fetchFromDolarApi(): Promise<BcvRateInfo | null> {
  const res = await fetch("https://ve.dolarapi.com/v1/dolares/oficial", {
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(3500),
  });
  if (!res.ok) return null;
  const json = (await res.json()) as {
    promedio?: number;
    venta?: number;
    fechaActualizacion?: string;
  };
  const rate = Number(json.promedio ?? json.venta ?? 0);
  if (!Number.isFinite(rate) || rate <= 10) return null;

  return {
    tasaVes: round2(rate),
    fuente: "BCV Oficial (DolarApi)",
    fechaActualizacion: json.fechaActualizacion ?? new Date().toISOString(),
    esEnVivo: true,
  };
}

async function fetchFromBdvFallback(): Promise<BcvRateInfo | null> {
  const res = await fetch(
    "https://www.bancodevenezuela.com/files/tasas/tasas2.json",
    {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(3500),
    }
  );
  if (!res.ok) return null;
  const json = (await res.json()) as {
    dolar?: string | number;
    fecha?: string;
  };
  const raw = String(json.dolar ?? "").replace(",", ".");
  const rate = Number(raw);
  if (!Number.isFinite(rate) || rate <= 10) return null;

  return {
    tasaVes: round2(rate),
    fuente: "BCV / Banco de Venezuela",
    fechaActualizacion: json.fecha ?? new Date().toISOString(),
    esEnVivo: true,
  };
}

export async function getOfficialBcvRate(
  forceRefresh = false
): Promise<BcvRateInfo> {
  const todayKey = getVenezuelaDayKey();
  const cached = globalCache.__kinetixBcvCache;

  if (
    !forceRefresh &&
    cached &&
    cached.dayKey === todayKey &&
    Date.now() - cached.fetchedAtMs < TTL_MS
  ) {
    return cached.data;
  }

  // En pruebas automatizadas unitarias sin red o offline controlado respetamos fallback rápido si se indica
  if (process.env.KINETIX_OFFLINE_BCV === "1") {
    return {
      tasaVes: DEFAULT_REF_RATE_VES,
      fuente: "Tasa Ref. Offline",
      fechaActualizacion: new Date().toISOString(),
      esEnVivo: false,
    };
  }

  try {
    const primary = await fetchFromDolarApi().catch(() => null);
    const live = primary ?? (await fetchFromBdvFallback().catch(() => null));
    if (live) {
      globalCache.__kinetixBcvCache = {
        data: live,
        fetchedAtMs: Date.now(),
        dayKey: todayKey,
      };
      return live;
    }
  } catch {
    // Continúa con respaldo
  }

  if (cached) {
    return cached.data;
  }

  return {
    tasaVes: DEFAULT_REF_RATE_VES,
    fuente: "Respaldo BCV Local",
    fechaActualizacion: new Date().toISOString(),
    esEnVivo: false,
  };
}
