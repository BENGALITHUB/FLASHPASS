import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, ShieldCheck, FileText, RotateCcw, Mail, MapPin, Lock, CheckCircle2, Phone } from 'lucide-react';
import Header from '../components/common/Header';
import SiteFooter from '../components/landing/SiteFooter';
import { safeGoBack } from '../utils/navigation';

const TABS = [
  { id: 'privacy', to: '/privacy', label: 'Privacy Policy', icon: Shield },
  { id: 'data-protection', to: '/data-protection', label: 'Data Protection', icon: ShieldCheck },
  { id: 'terms', to: '/terms', label: 'Terms & Conditions', icon: FileText },
  { id: 'refund', to: '/refund-policy', label: 'Refund & Cancellation', icon: RotateCcw }
];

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

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <button
            type="button"
            onClick={() => safeGoBack(navigate, '/')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface-2 border border-border hover:border-primary text-xs font-mono font-bold text-text-muted hover:text-primary transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-primary" />
            <span>Back</span>
          </button>

          <nav aria-label="Legal documents" className="flex flex-wrap items-center gap-2">
            {TABS.map(({ id, to, label, icon: Icon }) => {
              const active = id === docType;
              return (
                <Link
                  key={id}
                  to={to}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-mono text-xs font-bold border transition-all ${
                    active
                      ? 'bg-primary text-black border-black shadow-[2px_2px_0_#000]'
                      : 'bg-surface border-border text-text-muted hover:text-white hover:border-white/30'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <article className="rounded-3xl bg-surface border-2 border-border shadow-[6px_6px_0_#000] overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-white/10 bg-gradient-to-r from-primary/10 via-transparent to-info/10">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/15 border border-primary/40 font-mono text-[10px] font-bold uppercase tracking-wider text-primary">
              <Lock className="w-3 h-3" /> {doc.badge}
            </span>
            <h1 className="mt-3 font-comic text-4xl sm:text-5xl text-white tracking-wide leading-none">
              {doc.title}
            </h1>
            <p className="mt-2 font-mono text-xs text-text-muted">
              Last updated: <span className="text-white">{doc.updated}</span> • Operated by <span className="text-primary">Bengal IT Hub Pvt Ltd</span>
            </p>
            <p className="mt-4 text-sm sm:text-base text-text-muted leading-relaxed">
              {doc.intro}
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-7">
            {doc.sections.map((section) => (
              <section key={section.heading} className="space-y-2.5">
                <h2 className="font-sans font-bold text-lg sm:text-xl text-white">
                  {section.heading}
                </h2>
                <ul className="space-y-2">
                  {section.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-text-muted leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-info shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            <div className="mt-8 rounded-2xl bg-[#0B0B14] border border-white/10 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="font-mono text-xs font-bold uppercase tracking-wider text-primary">Official Support &amp; Grievance Desk</div>
                <div className="text-sm text-white font-semibold">Bengal IT Hub Pvt Ltd</div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-mono text-text-muted">
                  <a href="mailto:bengalithub@gmail.com" className="inline-flex items-center gap-1.5 text-info hover:underline">
                    <Mail className="w-3.5 h-3.5 shrink-0" /> bengalithub@gmail.com
                  </a>
                  <a href="tel:+919230653975" className="inline-flex items-center gap-1.5 text-primary hover:underline">
                    <Phone className="w-3.5 h-3.5 shrink-0" /> +91 92306 53975
                  </a>
                  <span className="inline-flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                    <span>11, Hospital Link Rd, Eastern Park, Patwari Para, Santoshpur, Kolkata, West Bengal 700075, India</span>
                  </span>
                </div>
              </div>
              <Link
                to="/my-ticket"
                className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-black font-mono text-xs font-extrabold uppercase tracking-wider border-2 border-black shadow-[2px_2px_0_#000]"
              >
                Ticket Recovery →
              </Link>
            </div>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
