"use client";

import { useState, type FormEvent } from "react";

export function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState("sending");
    setErrors({});
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrors(json.errors ?? {});
        setState("error");
        return;
      }
      form.reset();
      setState("sent");
    } catch {
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div role="status" className="rounded-[2rem] bg-navy p-10 text-cream">
        <p className="font-display text-3xl">Bedankt voor je bericht!</p>
        <p className="mt-3 text-cream/75">We nemen zo snel mogelijk contact met je op.</p>
        <button type="button" onClick={() => setState("idle")} className="btn btn-light mt-8">Nieuw bericht</button>
      </div>
    );
  }

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium">{label}</label>
      <input id={name} name={name} required aria-invalid={!!errors[name]} className="field" {...props} />
      {errors[name] && <p className="mt-1.5 text-sm font-semibold">{errors[name]}</p>}
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {field("name", "Naam", { autoComplete: "name" })}
        {field("email", "E-mailadres", { type: "email", autoComplete: "email" })}
      </div>
      {field("orderId", "Bestelnummer (optioneel)", { required: false })}
      <div>
        <label htmlFor="message" className="mb-1.5 block text-sm font-medium">Bericht</label>
        <textarea id="message" name="message" rows={6} required aria-invalid={!!errors.message} className="field resize-y" />
        {errors.message && <p className="mt-1.5 text-sm font-semibold">{errors.message}</p>}
      </div>
      {/* honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {state === "error" && !Object.keys(errors).length && (
        <p role="alert" className="text-sm font-semibold">Er ging iets mis. Probeer het opnieuw.</p>
      )}
      <button type="submit" disabled={state === "sending"} className="btn btn-primary w-full sm:w-auto">
        {state === "sending" ? "Versturen…" : "Bericht versturen"}
      </button>
    </form>
  );
}
