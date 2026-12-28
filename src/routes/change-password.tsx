import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Field, Shell, controlClass } from "@/components/shell";
import { changePassword } from "@/lib/book";
import { useDesk } from "@/lib/desk";

export const Route = createFileRoute("/change-password")({ component: ChangePage });

function ChangePage() {
  const token = useDesk((state) => state.sessionToken);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [note, setNote] = useState("");
  return (
    <Shell>
      <form
        className="mx-auto max-w-md px-5 py-16"
        onSubmit={(event) => {
          event.preventDefault();
          if (!token) {
            setNote("Sign in first.");
            return;
          }
          void changePassword({ data: { token, current, next } }).then((result) => setNote(result.error || "Password changed."));
        }}
      >
        <h1 className="display text-pine">Change the password</h1>
        <p className="mt-4 text-sm text-sage">The new password is stored as a hash. The old one is checked first.</p>
        <Field label="Current password"><input className={controlClass} type="password" value={current} onChange={(event) => setCurrent(event.target.value)} required /></Field>
        <Field label="New password"><input className={controlClass} type="password" value={next} onChange={(event) => setNext(event.target.value)} required minLength={8} /></Field>
        {note ? <p className="text-sm text-pine">{note}</p> : null}
        <button className="mt-4 bg-pine px-4 py-3 text-sm text-cream" type="submit">Change</button>
      </form>
    </Shell>
  );
}
