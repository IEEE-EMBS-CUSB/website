"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Send } from "lucide-react";

interface ContactFormProps {
  topics: readonly string[];
  fallbackEmail: string;
  heading?: string;
  subtitle?: string;
}

export function ContactForm({
  topics,
  fallbackEmail,
  heading = "Send a message",
  subtitle = "Inquiries go directly to our chapter leadership and partnerships team.",
}: ContactFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [topic, setTopic] = useState(topics[0] ?? "General Chapter Inquiry");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setErrorMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          organization,
          topic,
          message,
          website,
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        setStatus("error");
        setErrorMessage(
          payload.error ??
            `Could not send your message. You can also email ${fallbackEmail}.`
        );
        return;
      }

      setStatus("success");
      setName("");
      setEmail("");
      setOrganization("");
      setMessage("");
    } catch {
      setStatus("error");
      setErrorMessage(
        `Network error while sending. You can reach us directly at ${fallbackEmail}.`
      );
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className="rounded-xl border border-embs-teal-deep/25 bg-white p-7 desktop:p-8"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 size-6 shrink-0 text-embs-teal-deep"
            aria-hidden="true"
          />
          <div>
            <h2 className="font-heading text-xl font-bold text-ieee-navy">
              Message received
            </h2>
            <p className="mt-2 max-w-[50ch] text-base leading-[1.68] text-muted-foreground">
              Thank you for reaching out to IEEE EMBS Cairo University. Our team
              will follow up via email shortly.
            </p>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="mt-5 inline-flex h-10 cursor-pointer items-center rounded-lg border border-border bg-white px-4 text-sm font-semibold text-ieee-navy transition-colors duration-200 hover:border-embs-purple hover:text-embs-purple motion-reduce:transition-none"
            >
              Send another message
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-xl border border-border bg-white p-6 shadow-xs desktop:p-8"
    >
      <div>
        <h2 className="font-heading text-xl font-bold text-ieee-navy">
          {heading}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>

      {/* Honeypot field hidden from assistive tech and sighted visitors */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-sm font-semibold text-ieee-navy"
          >
            Full name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="mt-1.5 h-11 w-full rounded-lg border border-input bg-white px-3.5 text-base text-foreground outline-none transition-colors duration-200 placeholder:text-muted-foreground/70 focus:border-embs-purple focus:ring-2 focus:ring-embs-purple/20 motion-reduce:transition-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block text-sm font-semibold text-ieee-navy"
          >
            Email address
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@organization.org"
            className="mt-1.5 h-11 w-full rounded-lg border border-input bg-white px-3.5 text-base text-foreground outline-none transition-colors duration-200 placeholder:text-muted-foreground/70 focus:border-embs-purple focus:ring-2 focus:ring-embs-purple/20 motion-reduce:transition-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-topic"
            className="block text-sm font-semibold text-ieee-navy"
          >
            Topic
          </label>
          <select
            id="contact-topic"
            name="topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-lg border border-input bg-white px-3.5 text-base text-foreground outline-none transition-colors duration-200 focus:border-embs-purple focus:ring-2 focus:ring-embs-purple/20 motion-reduce:transition-none"
          >
            {topics.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="contact-organization"
            className="block text-sm font-semibold text-ieee-navy"
          >
            Organization <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <input
            id="contact-organization"
            name="organization"
            type="text"
            autoComplete="organization"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="Company, hospital, or university"
            className="mt-1.5 h-11 w-full rounded-lg border border-input bg-white px-3.5 text-base text-foreground outline-none transition-colors duration-200 placeholder:text-muted-foreground/70 focus:border-embs-purple focus:ring-2 focus:ring-embs-purple/20 motion-reduce:transition-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-sm font-semibold text-ieee-navy"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your partnership idea, talk topic, or question."
          className="mt-1.5 w-full rounded-lg border border-input bg-white px-3.5 py-3 text-base leading-[1.6] text-foreground outline-none transition-colors duration-200 placeholder:text-muted-foreground/70 focus:border-embs-purple focus:ring-2 focus:ring-embs-purple/20 motion-reduce:transition-none"
        />
      </div>

      {status === "error" && errorMessage && (
        <p role="alert" className="text-sm font-semibold text-destructive">
          {errorMessage}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-embs-purple px-6 text-sm font-semibold text-white transition-colors duration-200 hover:bg-embs-purple-deep disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
        >
          <Send className="size-4" aria-hidden="true" />
          <span>{status === "submitting" ? "Sending..." : "Send message"}</span>
        </button>

        <p className="text-sm text-muted-foreground">
          Prefer email?{" "}
          <a
            href={`mailto:${fallbackEmail}`}
            className="font-semibold text-ieee-blue hover:underline"
          >
            {fallbackEmail}
          </a>
        </p>
      </div>
    </form>
  );
}
