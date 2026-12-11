"use client";

import { useState } from "react";
import { ArrowRight, Banknote, Check, Copy, CreditCard, Heart, Smartphone } from "lucide-react";
import { MarketingLayout } from "@/components/marketing-layout";

const mpesaNumber = "+254 768 207 683";
const paypalEmail = "hyacinthonchangu65@gmail.com";
const paypalUrl =
  "https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=hyacinthonchangu65%40gmail.com&item_name=Support%20MAXY&currency_code=USD";

export default function DonatePage() {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const [amount, setAmount] = useState("10");
  const paypalCheckoutUrl = `${paypalUrl}&amount=${encodeURIComponent(amount)}`;

  async function copyMpesaNumber() {
    setCopied(false);
    setCopyError("");
    try {
      await navigator.clipboard.writeText("+254768207683");
      setCopied(true);
    } catch (error) {
      setCopyError(error instanceof Error ? error.message : "Unable to copy the M-Pesa number.");
    }
  }

  return (
    <MarketingLayout>
      <section>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f3cf78]">Help good ideas take root</p>
        <h1 className="mt-3 flex items-center gap-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          Support MAXY <Heart className="h-8 w-8 fill-[#e8b94f] text-[#e8b94f]" aria-hidden="true" />
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-white/85">
          Your contribution helps us keep building practical tools for African businesses. Choose a method that works for you.
        </p>
      </section>

      <section aria-label="Donation methods" className="mt-10 grid gap-5 lg:grid-cols-2">
        <article className="rounded-2xl border border-[#e1e7de] bg-white/95 p-6 shadow-card sm:p-8">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e2f2e9] text-primary">
            <CreditCard className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-xl font-semibold text-ink">Donate with PayPal</h2>
          <p className="mt-2 text-sm leading-6 text-secondary">
            Choose an amount below, then continue to PayPal to complete your contribution. PayPal may ask you to sign in or offer a card payment, depending on your location and its checkout options.
          </p>
          <p className="mt-4 break-all rounded-lg bg-[#f5f4ed] px-3 py-2 text-sm text-ink">{paypalEmail}</p>
          <label className="mt-4 block text-sm font-medium text-ink">
            Contribution amount (USD)
            <select value={amount} onChange={(event) => setAmount(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-border bg-white px-3">
              <option value="5">US$5</option>
              <option value="10">US$10</option>
              <option value="25">US$25</option>
              <option value="50">US$50</option>
              <option value="100">US$100</option>
            </select>
          </label>
          <a
            href={paypalCheckoutUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-lg bg-[#103f79] px-5 text-sm font-semibold text-white transition hover:bg-[#0b315e]"
          >
            Continue to PayPal <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </article>

        <article className="rounded-2xl border border-[#e1e7de] bg-white/95 p-6 shadow-card sm:p-8">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e2f2e9] text-primary">
            <Smartphone className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-xl font-semibold text-ink">Donate with M-Pesa</h2>
          <p className="mt-2 text-sm leading-6 text-secondary">
            In M-Pesa, choose <strong className="text-ink">Send Money</strong>, enter this number and confirm the recipient shown on your phone before sending.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#f5f4ed] px-4 py-3">
            <span className="text-lg font-semibold tracking-wide text-ink">{mpesaNumber}</span>
            <button type="button" onClick={() => void copyMpesaNumber()} className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-white px-3 text-sm font-medium text-primary hover:bg-[#e2f2e9]">
              {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              {copied ? "Copied" : "Copy number"}
            </button>
          </div>
          {copyError && <p role="alert" className="mt-2 text-sm text-danger">{copyError}</p>}
          <p className="mt-3 text-xs leading-5 text-secondary">Add “MAXY donation” as the message/reference if your M-Pesa flow provides one.</p>
        </article>
      </section>

      <section className="mt-6 rounded-2xl border border-[#e1e7de] bg-white/80 p-6">
        <div className="flex items-start gap-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f8ecd0] text-[#966510]">
            <Banknote className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-semibold text-ink">More ways to support</h2>
            <p className="mt-2 text-sm leading-6 text-secondary">
              Card checkout, bank transfer and other mobile-money options are not configured yet. We’ll add them when their payment providers and receiving details are ready.
            </p>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
