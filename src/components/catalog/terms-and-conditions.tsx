const TERMS = [
  "Please allow up to 2 hours for preparation before dispatch.",
  "Minimum purchase of IDR 350,000 (subtotal) for slice cake is required for delivery.",
  "Delivery is available with a flat fare of IDR 25,000 (DKI Jakarta, Alam Sutera, BSD, Gading Serpong & Karawaci), IDR 125,000 (Depok, Tangerang & Bekasi), IDR 250,000 (Bogor) & IDR 50,000 (Surabaya).",
  "Please note: our cakes may contain allergens such as nuts, dairy, and gluten.",
  "Cancellations may be accommodated for orders that have not yet been dispatched or scheduled for same-day delivery. Please allow up to 14 working days for the refund process.",
] as const

export function TermsAndConditions() {
  return (
    <section aria-labelledby="terms-title" className="flex flex-col gap-2">
      <h2 id="terms-title" className="text-sm leading-5 font-semibold uppercase">
        Terms &amp; conditions
      </h2>
      <ul className="list-disc space-y-0.5 pl-5 text-xs leading-4 marker:text-raisin/60 lg:text-[13px] lg:leading-[18px]">
        {TERMS.map((term) => (
          <li key={term}>{term}</li>
        ))}
      </ul>
    </section>
  )
}
