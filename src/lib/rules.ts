export const RULE_KEYS = [
  "showroom",
  "intake",
  "orders",
  "production",
  "dispatch",
  "finance",
  "payments",
  "tax",
  "supplier",
  "planning",
  "service",
  "deputy",
  "close",
  "partner",
  "trials",
  "legal",
  "trademark",
  "engineering",
  "commercial",
  "premises",
  "capital",
  "merchant",
  "recovery",
  "staff",
  "margin",
] as const;

export type RuleKey = (typeof RULE_KEYS)[number];

export type EvidenceFile = {
  name: string;
  type: string;
  size: number;
  data: string;
  at: string;
};

export type Rule = {
  key: RuleKey;
  group: "Shop" | "Money" | "Record";
  title: string;
  body: string;
  evidence: boolean;
};

export const RULES: Rule[] = [
  { key: "showroom", group: "Shop", title: "Showroom", body: "On, the public rooms are open. Off, they carry a pause. The desk stays open either way.", evidence: false },
  { key: "intake", group: "Shop", title: "Intake", body: "On, a new request can be sent. Off, it is refused. Requests already on the desk stay.", evidence: false },
  { key: "orders", group: "Shop", title: "Orders", body: "On, an open request can be accepted and reserve stock.", evidence: false },
  { key: "production", group: "Shop", title: "Production", body: "On, the enterprise can make a house whose books are already settled. Off, an accepted order cannot advance.", evidence: false },
  { key: "dispatch", group: "Shop", title: "Dispatch", body: "On, the enterprise can release an order whose books are settled. Off, the cassettes stay. A carrier file is storage. It does not throw this switch.", evidence: true },
  { key: "planning", group: "Shop", title: "Planning release", body: "On, the founder can save the planning register. Off, the numbers can still be read.", evidence: false },
  { key: "service", group: "Shop", title: "Service", body: "On, a service note can be written against an order. Off, the stage exists and does not take a case.", evidence: true },
  { key: "partner", group: "Shop", title: "Partner run", body: "On, a partner batch is permitted in the software. The file is the licence copy, not the permission.", evidence: true },
  { key: "trials", group: "Shop", title: "Measured trial", body: "On, a trial record may be kept. The file is the measurement. The switch is the permission.", evidence: true },
  { key: "finance", group: "Money", title: "Finance", body: "On, the founder settles an accepted order before it is made, and the ledger is visible. Off, the books stay open and the house is not made.", evidence: false },
  { key: "payments", group: "Money", title: "Payments", body: "On, checkout can record a payment instruction, with or without a merchant file. Off, it stops at once. It does not charge a card.", evidence: false },
  { key: "tax", group: "Money", title: "Tax", body: "On, settlement adds 15% GCT, the rate in force since 1 April 2020. 16.5% is the old rate. 25% is telephone GCT. Neither is added. SCT on timber is zero.", evidence: false },
  { key: "supplier", group: "Money", title: "Supplier prices", body: "On, offers kept on the 38 lines may be cited. Off, they stay in the register and are not released.", evidence: true },
  { key: "close", group: "Money", title: "Period close", body: "On, the founder can mark a period closed. The file is the working paper.", evidence: true },
  { key: "deputy", group: "Money", title: "Deputy close", body: "On, staff may settle and dispatch. Off, only the founder does, and the enterprise holds the cassettes.", evidence: false },
  { key: "capital", group: "Money", title: "Working capital", body: "On, funding is treated as in hand for planning. The letter is only a stored file.", evidence: true },
  { key: "merchant", group: "Money", title: "Merchant record", body: "On, checkout may say a merchant file is in force. The file does not turn payments on.", evidence: true },
  { key: "margin", group: "Money", title: "Repeatable margin", body: "On, the practice may treat margin as repeatable. The file is the evidence copy.", evidence: true },
  { key: "legal", group: "Record", title: "Legal registration", body: "On, the entity is treated as registered. The certificate is storage.", evidence: true },
  { key: "trademark", group: "Record", title: "Trademark", body: "On, the names are treated as cleared. The paper is storage.", evidence: true },
  { key: "engineering", group: "Record", title: "Engineering", body: "On, a drawing is treated as accepted for planning. It is not a physical build.", evidence: true },
  { key: "commercial", group: "Record", title: "Commercial approval", body: "On, selling is permitted. The approval file is storage.", evidence: true },
  { key: "premises", group: "Record", title: "Premises", body: "On, a site is treated as held. The insurance file is storage.", evidence: true },
  { key: "recovery", group: "Record", title: "Recovery", body: "On, a snapshot is treated as the restore point. The file is storage, not a second server.", evidence: true },
  { key: "staff", group: "Record", title: "Staff separation", body: "On, the role split is treated as witnessed. The note is storage.", evidence: true },
];

export const LEGACY_SWITCHES: Record<RuleKey, boolean> = {
  showroom: false,
  intake: true,
  orders: true,
  production: true,
  dispatch: true,
  finance: false,
  payments: false,
  tax: false,
  supplier: false,
  planning: true,
  service: false,
  deputy: false,
  close: false,
  partner: false,
  trials: false,
  legal: false,
  trademark: false,
  engineering: false,
  commercial: false,
  premises: false,
  capital: false,
  merchant: false,
  recovery: false,
  staff: false,
  margin: false,
};

export const DEFAULT_SWITCHES: Record<RuleKey, boolean> = {
  showroom: true,
  intake: true,
  orders: true,
  production: true,
  dispatch: true,
  finance: true,
  payments: false,
  tax: true,
  supplier: true,
  planning: true,
  service: true,
  deputy: false,
  close: true,
  partner: true,
  trials: true,
  legal: true,
  trademark: true,
  engineering: true,
  commercial: true,
  premises: true,
  capital: true,
  merchant: true,
  recovery: true,
  staff: true,
  margin: true,
};

export function isLegacySwitches(recorded: Partial<Record<RuleKey, boolean>> | undefined) {
  return RULE_KEYS.every((key) => (recorded?.[key] ?? LEGACY_SWITCHES[key]) === LEGACY_SWITCHES[key]);
}

export function ruleOn(switches: Partial<Record<RuleKey, boolean>> | undefined, key: RuleKey) {
  const value = switches?.[key];
  return typeof value === "boolean" ? value : DEFAULT_SWITCHES[key];
}

export function ruleScore(switches: Partial<Record<RuleKey, boolean>> | undefined) {
  const on = RULE_KEYS.filter((key) => ruleOn(switches, key)).length;
  return { on, total: RULE_KEYS.length };
}
