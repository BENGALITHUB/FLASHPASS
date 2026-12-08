import React from 'react';
import { ArrowRight, CheckCircle2, Eye, FileDown, FileText } from 'lucide-react';
import Magnetic, { MagneticGlow } from '../common/Magnetic';

/**
 * Premium partnership offer card (sponsor / stall), styled to match EventShowcaseCard.
 * `offer` shape: { theme: {a, b, text, ctaText}, icon, badge, kicker, title, description,
 *                  stats: [{value, label}], choicesLabel, choices: [{id, emoji, name, sub?, price?}],
 *                  perks: [{title, text}], cta, footnote }
 * onPick(id) opens the inquiry form with that package / stall already chosen.
 * proposal ({ url, fileName }) adds View / Download buttons for the sponsorship PDF.
 */
export default function PartnerOfferCard({ offer, onClick, onPick, proposal = null }) {
  const { theme, icon: Icon } = offer;
  const choices = offer.choices || [];
  const priced = choices.some((c) => c.price);

  return (
    <article className="partner-offer relative group h-full min-w-0">
      <div
        className="absolute -inset-2 rounded-[2rem] blur-2xl opacity-20 group-hover:opacity-40 transition-opacity duration-500"
        style={{ background: `linear-gradient(120deg, ${theme.a}, ${theme.b})` }}
      />

      <div
        className="relative h-full rounded-[1.75rem] p-[2px] shadow-[8px_8px_0_#000] transition-transform duration-300 group-hover:-translate-y-1"
        style={{ background: `linear-gradient(135deg, ${theme.a}, ${theme.b} 60%, ${theme.a})` }}
      >
        <div className="relative h-full rounded-[calc(1.75rem-2px)] bg-[#0D0D1A] overflow-hidden flex flex-col">
          {/* Themed art */}
          <div
            className="absolute inset-0 opacity-[0.16] pointer-events-none"
            style={{ background: `radial-gradient(circle at 0% 0%, ${theme.a}, transparent 50%), radial-gradient(circle at 100% 100%, ${theme.b}, transparent 45%)` }}
          />
          <div className="absolute inset-0 bg-halftone opacity-30 pointer-events-none" />
          <Icon
            className="absolute -right-8 -top-8 w-56 h-56 pointer-events-none opacity-[0.06] rotate-12"
            style={{ color: theme.a }}
            aria-hidden="true"
          />

          <div className="relative p-4 sm:p-6 xl:p-8 flex-1 flex flex-col">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border-2 border-black shadow-[2px_2px_0_#000] font-mono text-[10px] font-bold uppercase tracking-wider text-black"
                style={{ background: theme.a }}
              >
                ★ {offer.badge}
              </span>
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider" style={{ color: theme.a }}>
                {offer.kicker}
              </span>
            </div>

            <div className="mt-5 flex items-start gap-3">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center border-2 border-black shadow-[3px_3px_0_#000] shrink-0 text-black"
                style={{ background: `linear-gradient(135deg, ${theme.a}, ${theme.b})` }}
              >
                <Icon className="w-7 h-7" />
              </div>
              <h3
                className="font-comic text-3xl sm:text-4xl uppercase tracking-wide leading-[0.95]"
                style={{ color: theme.text, textShadow: `3px 3px 0 #000, 5px 5px 0 ${theme.b}55` }}
              >
                {offer.title}
              </h3>
            </div>

            <p className="mt-4 text-sm text-text-muted leading-relaxed">{offer.description}</p>

            {/* Stats */}
            <div className="mt-5 grid grid-cols-3 gap-2">
              {offer.stats.map(({ value, label }) => (
                <div key={label} className="rounded-xl bg-black/30 border border-white/10 min-w-0 px-2 sm:px-3 py-2">
                  <div className="font-comic text-lg sm:text-2xl [overflow-wrap:anywhere] text-white leading-tight">{value}</div>
                  <div className="font-mono text-[10px] uppercase text-text-muted">{label}</div>
                </div>
              ))}
            </div>

            {/* Pick a package / stall: opens the form with it already chosen */}
            {choices.length > 0 && onPick && (
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider" style={{ color: theme.a }}>
                    {offer.choicesLabel}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-text-muted">Tap to enquire →</span>
                </div>
                <div className={`grid gap-2 ${priced ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
                  {choices.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onPick(c.id)}
                      className="group/chip relative flex min-w-0 items-center gap-2 overflow-hidden rounded-xl border-2 border-black bg-[#14142A] px-2.5 py-2 text-left shadow-[3px_3px_0_#000] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#000] active:translate-y-0.5 active:shadow-[1px_1px_0_#000] cursor-pointer"
                      style={{ '--chip': theme.a }}
                    >
                      {/* fills with the card colour on hover */}
                      <span className="pointer-events-none absolute inset-0 origin-left scale-x-0 transition-transform duration-300 group-hover/chip:scale-x-100" style={{ background: `${theme.a}26` }} aria-hidden="true" />
                      <span className="relative grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 border-black text-sm" style={{ background: theme.a }}>
                        <span className={theme.ctaText === '#fff' ? 'drop-shadow-[1px_1px_0_#000]' : ''}>{c.emoji}</span>
                      </span>
                      <span className="relative min-w-0 flex-1 leading-tight">
                        <span className="block truncate font-comic text-[15px] tracking-wide text-white">{c.name}</span>
                        {c.sub && <span className="block truncate font-mono text-[9px] font-bold uppercase text-text-muted">{c.sub}</span>}
                      </span>
                      {c.price && (
                        <span className="relative shrink-0 font-comic text-base" style={{ color: theme.a }}>{c.price}</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Perks */}
            <ul className="mt-5 space-y-2.5 flex-1">
              {offer.perks.map((perk) => (
                <li key={perk.title} className="flex items-start gap-3 p-3 rounded-2xl bg-[#14142A]/90 border border-white/10 hover:border-white/25 transition-colors">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: theme.a }} />
                  <div>
                    <div className="text-sm font-bold text-text">{perk.title}</div>
                    <div className="text-xs text-text-muted leading-relaxed">{perk.text}</div>
                  </div>
                </li>
              ))}
            </ul>

            {/* Sponsorship proposal PDF */}
            {proposal?.url && (
              <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border-2 border-dashed p-3" style={{ borderColor: `${theme.a}88`, background: `${theme.a}12` }}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-black text-black shadow-[2px_2px_0_#000]" style={{ background: theme.a }}>
                  <FileText className="w-5 h-5" />
                </span>
                <span className="min-w-0 flex-1 basis-[55%] leading-tight">
                  <span className="block font-comic text-lg tracking-wide text-white">Sponsorship proposal</span>
                  <span className="block truncate font-mono text-[10px] text-text-muted">{proposal.fileName || 'PDF · packages & pricing'}</span>
                </span>
                <span className="flex w-full shrink-0 gap-2 sm:w-auto">
                <a
                  href={proposal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 sm:flex-none shrink-0 items-center justify-center gap-1 rounded-lg border-2 border-white/20 bg-white/10 px-2.5 py-1.5 font-mono text-[10px] font-extrabold uppercase text-white transition-colors hover:bg-white/20"
                >
                  <Eye className="w-3.5 h-3.5" /> View
                </a>
                <a
                  href={`${proposal.url}${proposal.url.includes('?') ? '&' : '?'}download=1`}
                  download={proposal.fileName || 'sponsorship-proposal.pdf'}
                  className="inline-flex flex-1 sm:flex-none shrink-0 items-center justify-center gap-1 rounded-lg border-2 border-black px-2.5 py-1.5 font-mono text-[10px] font-extrabold uppercase text-black shadow-[2px_2px_0_#000] transition-transform hover:-translate-y-0.5"
                  style={{ background: theme.a }}
                >
                  <FileDown className="w-3.5 h-3.5" /> Download
                </a>
                </span>
              </div>
            )}

            {/* CTA: a solid comic sticker button like the hero's */}
            <div className="mt-6 pt-5 border-t border-white/10">
              <Magnetic className="w-full" maxX={8} maxY={5} radius={40}>
                <button
                  type="button"
                  onClick={onClick}
                  className="kck-shine group/cta relative w-full overflow-hidden inline-flex items-center justify-center gap-2 sm:gap-2.5 whitespace-nowrap rounded-2xl border-[3px] border-black px-3 sm:px-5 py-3.5 font-comic text-[17px] min-[400px]:text-lg sm:text-xl tracking-wide sm:tracking-wider shadow-[5px_5px_0_#000] transition-all hover:-translate-y-0.5 hover:shadow-[7px_7px_0_#000] active:translate-y-0.5 active:shadow-[2px_2px_0_#000] cursor-pointer"
                  style={{ background: `linear-gradient(160deg, ${theme.a}, color-mix(in srgb, ${theme.a} 72%, #000))`, color: theme.ctaText || '#000' }}
                >
                  <span
                    className="pointer-events-none absolute inset-0 opacity-20"
                    style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1.2px)', backgroundSize: '6px 6px' }}
                    aria-hidden="true"
                  />
                  <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-lg border-2 border-black bg-black/15 transition-transform duration-200 group-hover/cta:-rotate-12">
                    <Icon className="w-[18px] h-[18px]" strokeWidth={2.5} />
                  </span>
                  <span className="relative">{offer.cta}</span>
                  <ArrowRight className="relative w-5 h-5 transition-transform duration-200 group-hover/cta:translate-x-1" strokeWidth={2.75} />
                  <MagneticGlow size={180} color="rgba(255,255,255,0.45)" />
                </button>
              </Magnetic>
              <p className="mt-2.5 text-center text-[10px] font-mono text-text-muted">{offer.footnote}</p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
