import { createServerFn } from "@tanstack/react-start";

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

function dollars(cents: number) {
  return Math.round(cents) / 100;
}

export const previewPlan = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const body = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
    const configJson = text(body.configJson);
    if (configJson.length > 40000) throw new Error("Plan is too large.");
    return { token: text(body.token), configJson };
  })
  .handler(async ({ data }) => {
    const { shopRole } = await import("./book.server");
    const role = await shopRole(data.token);
    if (role !== "founder" && role !== "staff") return { error: "Sign in as the shop.", json: "" };
    try {
      const { calculate } = await import("./planning/model.mjs");
      const config = data.configJson ? (JSON.parse(data.configJson) as Record<string, unknown>) : {};
      const result = calculate(config) as unknown as PlanResult;
      return { error: "", json: JSON.stringify(summarize(result)) };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "The plan did not run.", json: "" };
    }
  });

type Part = {
  code: string;
  name: string;
  quantity: number;
  basis: string;
  active: boolean;
  alternative: boolean;
  amount: number | null;
};

type PlanResult = {
  unitCount: number;
  counts: Record<string, number>;
  spareCount: number;
  parts: Part[];
  timber: { totalByLength: Record<string, { boards: number }> };
  capacity: {
    requiredMinutes: number;
    scheduledFinishWorkday: number;
    scheduledMinimum: number | null;
    staffing: { workers: number; finishWorkday: number; meetsWindow: boolean }[];
  };
  totals: { sales: number; profit: number };
  cash: { additionalOpeningCash: number; peakCredit: number };
  pricing: { known: boolean; confirmed: boolean; basis: string };
  orders: { id: string; units: number; price: number; priceFloor: number; action: string }[];
  losses: { profit: number }[];
  config: { workers: number; marginBps: number; timberMode: string };
};

function summarize(result: PlanResult) {
  const boards = Object.values(result.timber.totalByLength).reduce((sum, item) => sum + item.boards, 0);
  const held = result.parts.filter((item) => item.alternative).length;
  const outside = result.parts.filter((item) => item.quantity === 0).length;
  return {
    units: result.unitCount,
    counts: result.counts,
    spares: result.spareCount,
    lines: result.parts.length,
    counted: result.parts.filter((item) => item.active).length,
    held,
    outside,
    boards,
    hours: (result.capacity.requiredMinutes / 60).toFixed(1),
    finish: result.capacity.scheduledFinishWorkday,
    minimumCrew: result.capacity.scheduledMinimum,
    staffing: result.capacity.staffing.map((item) => ({ workers: item.workers, day: item.finishWorkday, fits: item.meetsWindow })),
    sales: dollars(result.totals.sales),
    profit: dollars(result.totals.profit),
    opening: dollars(result.cash.additionalOpeningCash),
    peakCredit: dollars(result.cash.peakCredit),
    basis: result.pricing.basis,
    known: result.pricing.known,
    confirmed: result.pricing.confirmed,
    parts: result.parts.map((item) => ({
      code: item.code,
      name: item.name,
      qty: item.quantity,
      basis: item.basis,
      active: item.active,
      alternative: item.alternative,
      amount: item.amount == null ? null : dollars(item.amount),
    })),
    orders: result.orders.map((item) => ({
      id: item.id,
      units: item.units,
      price: dollars(item.price),
      floor: dollars(item.priceFloor),
      action: item.action,
    })),
    losses: result.losses.length,
    repriced: result.losses.filter((item) => item.profit >= 0).length,
    workers: result.config.workers,
    margin: result.config.marginBps / 100,
    timber: result.config.timberMode,
  };
}
