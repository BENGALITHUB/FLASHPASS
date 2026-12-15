import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Shield, ShieldCheck, FileText, RotateCcw, Mail, MapPin, Lock,
  CheckCircle2, Phone, CalendarDays, Clock, ListOrdered, Printer, Building2, Ticket, Home, ChevronRight
} from 'lucide-react';
import Header from '../components/common/Header';
import SiteFooter from '../components/landing/SiteFooter';
import { safeGoBack } from '../utils/navigation';

const TABS = [
  { id: 'privacy', to: '/privacy', label: 'Privacy Policy', short: 'Privacy', icon: Shield, color: '#22D3EE' },
  { id: 'data-protection', to: '/data-protection', label: 'Data Protection', short: 'Data', icon: ShieldCheck, color: '#4ADE80' },
  { id: 'terms', to: '/terms', label: 'Terms & Conditions', short: 'Terms', icon: FileText, color: '#FFD60A' },
  { id: 'refund', to: '/refund-policy', label: 'Refund & Cancellation', short: 'Refund', icon: RotateCcw, color: '#FF2E88' }
];

const SUPPORT = [
  { href: 'mailto:bengalithub@gmail.com', icon: Mail, color: '#22D3EE', label: 'Email', value: 'bengalithub@gmail.com' },
  { href: 'tel:+919230653975', icon: Phone, color: '#FFD60A', label: 'Phone', value: '+91 92306 53975' },
  {
    href: 'https://www.google.com/maps/search/?api=1&query=11+Hospital+Link+Rd+Santoshpur+Kolkata+700075',
    icon: MapPin, color: '#FF2E88', label: 'Registered office', external: true,
    value: '11, Hospital Link Rd, Eastern Park, Patwari Para, Santoshpur, Kolkata, West Bengal 700075, India'
  }
];

// "1. Information We Collect" -> { num: '01', title: 'Information We Collect' }
const splitHeading = (heading, i) => {
  const m = heading.match(/^(\d+)\.\s*(.*)$/);
  return { num: String(m ? m[1] : i + 1).padStart(2, '0'), title: m ? m[2] : heading };
};

const DOCS = {
  privacy: {
    badge: 'Data & Privacy',
    title: 'Privacy Policy',
    updated: 'December 15, 2026',
    intro:
      'FlashPass (operated by Bengal IT Hub Pvt Ltd) respects your privacy. This policy explains what information we collect when you book event passes, use Ticket Recovery, or attend an event powered by FlashPass, and how we protect it.',
    sections: [
      {
        heading: '1. Information We Collect',
        items: [
          'Attendee details you provide during online checkout or at the venue Box Office: Full Name, 10-digit Mobile Number, and Email Address.',
          'Order and pass metadata: Order ID, Pass ID, selected ticket category, add-ons, payment status, and gate check-in timestamps.',
          'For group bookings: Name, mobile number, and email address for each ticket holder so individual QR passes can be issued.'
        ]
      },
      {
        heading: '2. Payment Security (PayU & Gateways)',
        items: [
          'All online UPI, Card, and NetBanking payments are processed directly by PCI-DSS compliant payment gateways (such as PayU).',
          'FlashPass never collects, views, or stores your UPI PIN, CVV, full card number, or netbanking passwords.'
        ]
      },
      {
        heading: '3. How We Use Your Information',
        items: [
          'To generate your cryptographically signed QR entry pass (HMAC-SHA256) and deliver it via Email (ZeptoMail), WhatsApp share, or PDF download.',
          'To allow pass lookup on Ticket Recovery (/my-ticket) and verify genuine entry at event gates (anti-passback & fraud prevention).',
          'We never sell, rent, or trade attendee contact details to third-party advertisers.'
        ]
      },
      {
        heading: '4. Cookies, Local Storage & Retention',
        items: [
          'FlashPass uses essential browser storage (such as offline pass caching and referral attribution codes) strictly for functionality — no third-party advertising trackers.',
          'Attendee PII is scheduled for anonymization 90 days after the event concludes, except where transaction records are required by Indian tax or accounting law.'
        ]
      },
      {
        heading: '5. Contact & Grievance Officer',
        items: [
          'Operator: Bengal IT Hub Pvt Ltd (Kolkata, West Bengal, India).',
          'For privacy questions, data correction, or deletion requests, email bengalithub@gmail.com with your Order ID.'
        ]
      }
    ]
  },
  terms: {
    badge: 'Platform Rules',
    title: 'Terms & Conditions',
    updated: 'December 15, 2026',
    intro:
      'By purchasing a ticket, generating a cash token, or entering an event using FlashPass (operated by Bengal IT Hub Pvt Ltd), you agree to the following terms.',
    sections: [
      {
        heading: '1. Digital Passes & Entry Validity',
        items: [
          'Each issued QR pass is valid only for the event, ticket tier, zones, and days (e.g., Day 1, Day 2, Day 3) printed on the pass.',
          'For multi-day passes, entry is tracked per event day during official gate hours set by the event organizer.',
          'Passes are issued to the named attendee and may not be resold above face value or used for unauthorized commercial promotions.'
        ]
      },
      {
        heading: '2. Anti-Passback & Hand-Stamp Policy',
        items: [
          'Every QR code is protected against duplicate screenshot reuse. Once scanned in for the day, a second scan of the same screenshot will be flagged at the gate.',
          'Where the event uses hand-stamp / wristband re-entry mode, guests exiting temporarily must carry a valid hand-stamp or wristband as instructed by gate staff.'
        ]
      },
      {
        heading: '3. Pricing & Convenience Fees',
        items: [
          'Ticket prices and platform convenience fees are displayed transparently before payment on both online checkout and Box Office POS.',
          'Cash tokens generated online are subject to availability and expire if not paid at the venue Box Office before the token expiry time.'
        ]
      },
      {
        heading: '4. Venue Conduct & Organizer Rights',
        items: [
          'The event organizer reserves the right to deny entry or remove any guest violating venue safety rules, security checks, or local laws without refund.',
          'FlashPass acts as the ticketing and gate-ingress technology provider; event programming, schedules, and venue operations are managed by the respective event organizer.'
        ]
      },
      {
        heading: '5. Governing Law',
        items: [
          'These terms are governed by the laws of India, with exclusive jurisdiction in the courts of Kolkata, West Bengal.'
        ]
      }
    ]
  },
  refund: {
    badge: 'Payments & Refunds',
    title: 'Refund & Cancellation Policy',
    updated: 'December 15, 2026',
    intro:
      'Please review our cancellation and refund terms before completing your booking on FlashPass (operated by Bengal IT Hub Pvt Ltd).',
    sections: [
      {
        heading: '1. No Voluntary Cancellations',
        items: [
          'Once a pass is confirmed and issued, tickets are strictly non-refundable, non-cancellable, and non-exchangeable for cash at the attendee’s request.',
          'No-shows or unused event days on a multi-day pass are not eligible for partial refunds.'
        ]
      },
      {
        heading: '2. Failed or Duplicate Payments',
        items: [
          'If money is debited from your UPI/bank account but your pass was not generated due to a network or gateway timeout, the amount is automatically refunded by the payment gateway (PayU) and your bank within 5–7 business days.',
          'If you were accidentally charged twice for the same Order ID, email bengalithub@gmail.com with both transaction references for verification and refund.'
        ]
      },
      {
        heading: '3. Event Cancellation or Rescheduling',
        items: [
          'If an event is officially cancelled by the organizer, eligible pass holders will receive refund instructions from the organizer or platform.',
          'If an event is postponed or rescheduled, existing valid passes remain valid for the revised dates unless announced otherwise by the organizer.'
        ]
      },
      {
        heading: '4. Box Office Cash Sales & Refunds',
        items: [
          'Cash counter purchases are final once passes are issued. Only unused, un-scanned Box Office passes reversed within the counter’s permitted undo window are eligible for cash reversal.'
        ]
      },
      {
        heading: '5. Payment Support',
        items: [
          'Need help with a pending order or refund status? Contact bengalithub@gmail.com with your Order ID (CC-XXXXXXXX), registered mobile number, and payment reference.'
        ]
      }
    ]
  },
  'data-protection': {
    badge: 'DPDP Act 2023 Compliance',
    title: 'Data Protection Policy',
    updated: 'December 15, 2026',
    intro:
      'Bengal IT Hub Pvt Ltd (operator of FlashPass) is committed to safeguarding personal data in accordance with the Digital Personal Data Protection Act, 2023 (India) and industry security standards.',
    sections: [
      {
        heading: '1. Data Minimization & Purpose Limitation',
        items: [
          'We collect only the minimum personal data required to issue, deliver, and verify event entry passes (Name, 10-digit Mobile Number, Email Address, and Order/Pass ID).',
          'Attendee data is used strictly for pass issuance, gate verification, ticket recovery, and customer support — never sold or shared with third-party marketers.'
        ]
      },
      {
        heading: '2. Technical Safeguards & Encryption',
        items: [
          'All network traffic is encrypted in transit via HTTPS/TLS.',
          'Every QR pass is signed using HMAC-SHA256 with a pass-specific nonce to prevent forgery or unauthorized decoding.',
          'Staff credentials and PINs are hashed with bcrypt, and online payments are processed solely by PCI-DSS compliant gateways (PayU) without storing card or UPI PINs.'
        ]
      },
      {
        heading: '3. Role-Based Access Control (RBAC)',
        items: [
          'Gate scanner volunteers can only validate QR passes at entry/exit and cannot access buyer emails, financial ledgers, or bulk exports.',
          'Event Admins only access records scoped to their assigned event.'
        ]
      },
      {
        heading: '4. Data Retention & 90-Day PII Anonymization',
        items: [
          'Attendee personally identifiable information (PII) is scheduled for anonymization 90 days after the event concludes, while non-PII financial ledger totals are retained only as required by Indian tax and accounting laws.'
        ]
      },
      {
        heading: '5. Data Principal Rights & Grievance Redressal',
        items: [
          'Under the DPDP Act 2023, you have the right to request access, correction, or erasure of your personal data.',
          'To exercise these rights or report a security concern, email bengalithub@gmail.com or call +91 92306 53975 (Bengal IT Hub Pvt Ltd, Kolkata). We respond to data requests within 72 hours.'
        ]
      }
    ]
  }
};

export default function LegalPage({ docType = 'privacy' }) {
  const navigate = useNavigate();
  const doc = DOCS[docType] || DOCS.privacy;
  const tab = TABS.find((t) => t.id === docType) || TABS[0];
  const { color, icon: DocIcon } = tab;

  const sections = useMemo(
    () => doc.sections.map((s, i) => ({ ...s, ...splitHeading(s.heading, i), anchor: `section-${i + 1}` })),
    [doc]
  );
  const readMins = useMemo(() => {
    const words = [doc.intro, ...doc.sections.flatMap((s) => [s.heading, ...s.items])].join(' ').split(/\s+/).length;
    return Math.max(1, Math.round(words / 200));
  }, [doc]);

  // Scroll-spy for the contents sidebar
  const [activeAnchor, setActiveAnchor] = useState(sections[0]?.anchor);
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    setActiveAnchor(sections[0]?.anchor);
    const els = sections.map((s) => document.getElementById(s.anchor)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveAnchor(visible[0].target.id);
      },
      { rootMargin: '-120px 0px -55% 0px' }
    );
    els.forEach((el) => io.observe(el));
    const onScroll = () => setShowTop(window.scrollY > 700);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener('scroll', onScroll); };
  }, [sections]);

  const jumpTo = (anchor) => (e) => {
    e.preventDefault();
    document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActiveAnchor(anchor);
  };

  const related = TABS.filter((t) => t.id !== tab.id);

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col" style={{ '--c': color }}>
      <Header />

      <main className="relative flex-1 w-full overflow-hidden">
        {/* Ambient backdrop */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-halftone opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[480px] rounded-full blur-3xl opacity-[0.13]" style={{ background: color }} />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-16">
          {/* Breadcrumb + actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 print:hidden">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => safeGoBack(navigate, '/')}
                aria-label="Go back"
                className="w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-xl bg-surface-2 border-2 border-border hover:border-[color:var(--c)] text-text-muted hover:text-white hover:-translate-x-0.5 transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-mono text-[11px] text-text-muted min-w-0">
                <Link to="/" className="inline-flex items-center gap-1 hover:text-white transition-colors"><Home className="w-3.5 h-3.5" /> Home</Link>
                <ChevronRight className="w-3 h-3 text-white/25 shrink-0" />
                <span>Legal</span>
                <ChevronRight className="w-3 h-3 text-white/25 shrink-0" />
                <span className="font-bold truncate text-[color:var(--c)]">{tab.label}</span>
              </nav>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface-2 border-2 border-border hover:border-white/40 font-mono text-[11px] font-bold uppercase tracking-wider text-text-muted hover:text-white transition-all cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print / Save PDF
            </button>
          </div>

          {/* Document switcher */}
          <nav
            aria-label="Legal documents"
            className="grid grid-cols-2 lg:grid-cols-4 gap-2 p-1.5 rounded-2xl bg-surface/80 border-2 border-border backdrop-blur mb-8 print:hidden"
          >
            {TABS.map(({ id, to, label, short, icon: Icon, color: c }) => {
              const active = id === tab.id;
              return (
                <Link
                  key={id}
                  to={to}
                  aria-current={active ? 'page' : undefined}
                  style={{ '--t': c }}
                  className={`group/tab relative flex items-center gap-2.5 px-3 py-2.5 rounded-xl border-2 transition-all ${
                    active
                      ? 'bg-[color:var(--t)] text-black border-black shadow-[3px_3px_0_#000] -translate-y-0.5'
                      : 'border-transparent text-text-muted hover:text-white hover:bg-white/[0.04] hover:border-white/10'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      active ? 'bg-black/15' : 'bg-white/5 text-[color:var(--t)] group-hover/tab:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="font-mono text-[11px] sm:text-xs font-bold uppercase tracking-wider leading-tight">
                    <span className="sm:hidden">{short}</span>
                    <span className="hidden sm:inline">{label}</span>
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Hero */}
          <header className="relative rounded-3xl border-2 border-black bg-surface shadow-[6px_6px_0_#000] overflow-hidden mb-8">
            <div className="absolute top-0 inset-x-0 h-1.5" style={{ background: `linear-gradient(90deg, ${color}, #FF2E88, #22D3EE)` }} />
            <div className="pointer-events-none absolute inset-0 opacity-[0.12]" style={{ background: `radial-gradient(circle at 100% 0%, ${color}, transparent 55%)` }} />
            <DocIcon aria-hidden="true" className="pointer-events-none absolute -right-6 -bottom-10 w-56 h-56 sm:w-72 sm:h-72 opacity-[0.05] -rotate-12 text-white" />

            <div className="relative p-6 sm:p-10 flex flex-col sm:flex-row gap-6">
              <div
                className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-2xl border-2 border-black shadow-[4px_4px_0_#000] flex items-center justify-center -rotate-6"
                style={{ background: color }}
              >
                <DocIcon className="w-8 h-8 sm:w-10 sm:h-10 text-black" />
              </div>

              <div className="min-w-0 flex-1">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[color:var(--c)]"
                  style={{ borderColor: `${color}66`, background: `${color}1A` }}
                >
                  <Lock className="w-3 h-3" /> {doc.badge}
                </span>
                <h1 className="mt-3 font-comic text-4xl sm:text-6xl text-white uppercase tracking-wide leading-[0.95] drop-shadow-[3px_3px_0_#000]">
                  {doc.title}
                </h1>
                <p className="mt-4 max-w-3xl text-sm sm:text-base text-text-muted leading-relaxed">{doc.intro}</p>

                <div className="mt-5 flex flex-wrap gap-2 font-mono text-[11px]">
                  {[
                    { icon: CalendarDays, k: 'Updated', v: doc.updated },
                    { icon: Clock, k: 'Read', v: `${readMins} min` },
                    { icon: ListOrdered, k: 'Sections', v: sections.length },
                    { icon: Building2, k: 'Operator', v: 'Bengal IT Hub Pvt Ltd' }
                  ].map(({ icon: Icon, k, v }) => (
                    <span key={k} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/30 border border-white/10 text-text-muted">
                      <Icon className="w-3.5 h-3.5 text-[color:var(--c)]" />
                      {k}: <span className="text-white font-bold">{v}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </header>

          <div className="grid lg:grid-cols-[250px_minmax(0,1fr)] gap-8 items-start">
            {/* Contents sidebar */}
            <aside className="lg:sticky lg:top-28 space-y-4 print:hidden">
              <div className="rounded-2xl bg-surface border-2 border-border p-4">
                <div className="flex items-center gap-2 mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-text-muted">
                  <ListOrdered className="w-3.5 h-3.5 text-[color:var(--c)]" /> On this page
                </div>
                <ol className="space-y-1">
                  {sections.map(({ anchor, num, title }) => {
                    const active = anchor === activeAnchor;
                    return (
                      <li key={anchor}>
                        <a
                          href={`#${anchor}`}
                          onClick={jumpTo(anchor)}
                          className={`group/toc flex items-start gap-2.5 px-2.5 py-2 rounded-xl text-[13px] leading-snug border-l-2 transition-all ${
                            active
                              ? 'bg-white/[0.06] text-white border-[color:var(--c)]'
                              : 'text-text-muted border-transparent hover:text-white hover:bg-white/[0.03]'
                          }`}
                        >
                          <span className={`font-mono text-[10px] font-bold mt-0.5 ${active ? 'text-[color:var(--c)]' : 'text-white/30'}`}>{num}</span>
                          <span>{title}</span>
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="hidden lg:block rounded-2xl border-2 border-black p-4 shadow-[4px_4px_0_#000]" style={{ background: color }}>
                <div className="font-comic text-2xl text-black uppercase tracking-wide leading-none">Need help?</div>
                <p className="mt-1.5 text-xs text-black/75 leading-relaxed">Lost your pass or stuck on a payment? Recover it in seconds.</p>
                <Link
                  to="/my-ticket"
                  className="mt-3 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-black text-white font-mono text-[11px] font-bold uppercase tracking-wider hover:gap-2.5 transition-all"
                >
                  <Ticket className="w-3.5 h-3.5" /> Ticket Recovery <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </aside>

            {/* Sections */}
            <article className="space-y-4 min-w-0">
              {sections.map(({ anchor, num, title, items }) => (
                <section
                  key={anchor}
                  id={anchor}
                  aria-labelledby={`${anchor}-h`}
                  className="group/sec scroll-mt-28 relative rounded-2xl bg-surface border-2 border-border hover:border-white/20 p-5 sm:p-7 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <span
                      className="font-comic text-3xl sm:text-4xl leading-none text-[color:var(--c)] drop-shadow-[2px_2px_0_#000] w-12 shrink-0"
                      aria-hidden="true"
                    >
                      {num}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 id={`${anchor}-h`} className="font-heading font-bold text-lg sm:text-xl text-white leading-snug">
                        {title}
                      </h2>
                      <div className="h-0.5 w-10 rounded-full mt-2.5 mb-4 transition-all group-hover/sec:w-16" style={{ background: color }} />
                      <ul className="space-y-3">
                        {items.map((item) => (
                          <li key={item} className="flex items-start gap-3 text-sm sm:text-[15px] text-text-muted leading-relaxed">
                            <CheckCircle2 className="w-[18px] h-[18px] shrink-0 mt-0.5 text-[color:var(--c)]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </section>
              ))}

              {/* Support & Grievance desk */}
              <section aria-labelledby="legal-support" className="relative rounded-3xl bg-[#0B0B14] border-2 border-black shadow-[6px_6px_0_#000] overflow-hidden">
                <div className="absolute inset-0 bg-halftone opacity-20 pointer-events-none" />
                <div className="relative p-5 sm:p-7">
                  <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-accent">Official Support &amp; Grievance Desk</span>
                      <h3 id="legal-support" className="mt-1 font-comic text-3xl text-white uppercase tracking-wide leading-none">
                        Bengal IT Hub <span className="text-primary">Pvt Ltd</span>
                      </h3>
                    </div>
                    <Link
                      to="/my-ticket"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-black font-mono text-xs font-extrabold uppercase tracking-wider border-2 border-black shadow-[3px_3px_0_#000] hover:-translate-y-0.5 hover:shadow-[4px_5px_0_#000] active:translate-y-0.5 active:shadow-[1px_1px_0_#000] transition-all"
                    >
                      <Ticket className="w-4 h-4" /> Ticket Recovery
                    </Link>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    {SUPPORT.map(({ href, icon: Icon, color: c, label, value, external }) => (
                      <a
                        key={label}
                        href={href}
                        {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
                        style={{ '--s': c }}
                        className="group/sup flex items-start gap-3 p-3.5 rounded-2xl bg-white/[0.03] border-2 border-white/10 hover:border-[color:var(--s)] hover:-translate-y-0.5 hover:shadow-[4px_4px_0_var(--s)] transition-all sm:last:col-span-2"
                      >
                        <span className="w-10 h-10 rounded-xl flex items-center justify-center border-2 border-black shadow-[2px_2px_0_#000] shrink-0 group-hover/sup:-rotate-6 transition-transform" style={{ background: c }}>
                          <Icon className="w-5 h-5 text-black" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: c }}>{label}</span>
                          <span className="block text-sm text-white leading-snug mt-0.5 break-words">{value}</span>
                        </span>
                        <ArrowUpRight className="w-4 h-4 text-white/30 shrink-0 group-hover/sup:text-[color:var(--s)] transition-colors" />
                      </a>
                    ))}
                  </div>
                </div>
              </section>

              {/* Related documents */}
              <div className="pt-4 print:hidden">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-text-muted mb-3">Other legal documents</div>
                <div className="grid sm:grid-cols-3 gap-3">
                  {related.map(({ id, to, label, icon: Icon, color: c }) => (
                    <Link
                      key={id}
                      to={to}
                      style={{ '--r': c }}
                      className="group/rel flex items-center gap-3 p-3.5 rounded-2xl bg-surface border-2 border-border hover:border-[color:var(--r)] hover:-translate-y-0.5 hover:shadow-[4px_4px_0_var(--r)] transition-all"
                    >
                      <span className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center shrink-0 group-hover/rel:bg-[color:var(--r)] transition-colors">
                        <Icon className="w-4 h-4 text-[color:var(--r)] group-hover/rel:text-black transition-colors" />
                      </span>
                      <span className="flex-1 text-sm font-semibold text-white leading-tight">{label}</span>
                      <ArrowRight className="w-4 h-4 text-white/30 group-hover/rel:text-[color:var(--r)] group-hover/rel:translate-x-0.5 transition-all" />
                    </Link>
                  ))}
                </div>
              </div>
            </article>
          </div>
        </div>

        {/* Back to top */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className={`fixed right-4 bottom-24 sm:right-6 sm:bottom-8 z-40 w-11 h-11 rounded-xl border-2 border-black shadow-[3px_3px_0_#000] flex items-center justify-center text-black transition-all print:hidden ${
            showTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
          }`}
          style={{ background: color }}
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      </main>

      <div className="print:hidden">
        <SiteFooter />
      </div>
    </div>
  );
}
