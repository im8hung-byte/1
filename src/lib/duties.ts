export const DUTIES = [
  { duty: "Plan", seat: "Customer", holds: "Save a wall. It is not an order." },
  { duty: "Request", seat: "Customer", holds: "Send a request when intake is on." },
  { duty: "Estimate", seat: "Staff", holds: "Read the price. Do not settle." },
  { duty: "Produce", seat: "Staff", holds: "Run the day when production is on." },
  { duty: "Dispatch", seat: "Staff", holds: "Let an assembled order leave when dispatch is on." },
  { duty: "Verify", seat: "Staff", holds: "Mark a bay checked. That is not a certificate." },
  { duty: "Price", seat: "Founder", holds: "Move the cassette price on a scale from 50 to 200, in steps of 5. Staff may move it only while deputy is on. At 100 the counted price does not move." },
  { duty: "Finance", seat: "Founder", holds: "Settle the books before a house is made. Staff may settle or dispatch only if deputy is on. Otherwise the enterprise holds the cassettes." },
  { duty: "Release", seat: "Founder", holds: "Rules, planning release, and who may sit down." },
] as const;
