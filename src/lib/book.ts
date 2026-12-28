import { createServerFn } from "@tanstack/react-start";

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

function packed(result: { error: string } | { version: number; book: unknown; token?: string; user?: { id: string; email: string; name: string; role: string }; conflict?: boolean }) {
  if ("error" in result) return { error: result.error, version: 0, bookJson: "", token: "", userId: "", userEmail: "", userName: "", userRole: "", conflict: false };
  const user = "user" in result ? result.user : undefined;
  return {
    error: "",
    version: result.version,
    bookJson: JSON.stringify(result.book),
    token: result.token ?? "",
    userId: user?.id ?? "",
    userEmail: user?.email ?? "",
    userName: user?.name ?? "",
    userRole: user?.role ?? "",
    conflict: Boolean("conflict" in result && result.conflict),
  };
}

export const pullBook = createServerFn({ method: "GET" }).handler(async () => {
  const { pullBookRecord } = await import("./book.server");
  return packed(await pullBookRecord());
});

export const createFounderAccount = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const body = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
    return { name: text(body.name), email: text(body.email), password: text(body.password) };
  })
  .handler(async ({ data }) => {
    const { createFounderRecord } = await import("./book.server");
    return packed(await createFounderRecord(data.name, data.email, data.password));
  });

export const openCustomerAccount = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const body = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
    return { name: text(body.name), email: text(body.email), password: text(body.password) };
  })
  .handler(async ({ data }) => {
    const { openCustomerRecord } = await import("./book.server");
    return packed(await openCustomerRecord(data.name, data.email, data.password));
  });

export const signInAccount = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const body = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
    return { email: text(body.email), password: text(body.password) };
  })
  .handler(async ({ data }) => {
    const { signInRecord } = await import("./book.server");
    return packed(await signInRecord(data.email, data.password));
  });

export const changePassword = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const body = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
    return { token: text(body.token), current: text(body.current), next: text(body.next) };
  })
  .handler(async ({ data }) => {
    const { changePasswordRecord } = await import("./book.server");
    return packed(await changePasswordRecord(data.token, data.current, data.next));
  });

export const addSeat = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const body = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
    const role = body.role === "customer" ? "customer" : "staff";
    return { token: text(body.token), name: text(body.name), email: text(body.email), password: text(body.password), role: role as "staff" | "customer" };
  })
  .handler(async ({ data }) => {
    const { addSeatRecord } = await import("./book.server");
    return packed(await addSeatRecord(data.token, data.name, data.email, data.password, data.role));
  });

export const pushBook = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const body = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
    return { token: text(body.token), version: Number(body.version) || 0, bookJson: text(body.bookJson) };
  })
  .handler(async ({ data }) => {
    const { pushBookRecord } = await import("./book.server");
    return packed(await pushBookRecord(data.token, data.version, JSON.parse(data.bookJson)));
  });

export const importBook = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const body = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
    return { token: text(body.token), bookJson: text(body.bookJson) };
  })
  .handler(async ({ data }) => {
    const { importBookRecord } = await import("./book.server");
    return packed(await importBookRecord(data.token, data.bookJson));
  });

export const clearBook = createServerFn({ method: "POST" })
  .validator((input: unknown) => text((input && typeof input === "object" ? (input as { token?: unknown }).token : "")))
  .handler(async ({ data }) => {
    const { clearBookRecord } = await import("./book.server");
    return packed(await clearBookRecord(data));
  });

export const endBookSession = createServerFn({ method: "POST" })
  .validator((input: unknown) => text((input && typeof input === "object" ? (input as { token?: unknown }).token : "")))
  .handler(async ({ data }) => {
    const { endSession } = await import("./book.server");
    await endSession(data);
    return { ok: true };
  });
