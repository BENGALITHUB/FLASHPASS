import React from 'react';
import { Link } from 'react-router-dom';
import { Ticket, QrCode, Zap, Layers, Sparkles, ShieldCheck, ChevronRight, MapPin, MessageCircle, Mail, Phone, Shield, Lock, FileText, RotateCcw, ArrowUpRight, Clock, Heart } from 'lucide-react';
import { PremiumPanel } from './Premium';

// Optional WhatsApp community invite link (set VITE_WHATSAPP_COMMUNITY_URL to show the card)
const COMMUNITY_URL = import.meta.env.VITE_WHATSAPP_COMMUNITY_URL;

// Shared site footer (landing + organizers pages)
export default function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-[#08080F] px-4 sm:px-6 pt-16 pb-32">
      {/* Rainbow top edge + ambient glows */}
      <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-primary via-accent to-info" />
      <div className="pointer-events-none absolute -top-40 -left-32 w-[520px] h-[420px] rounded-full bg-accent/10 blur-3xl" />
      <div className="pointer-events-none absolute -top-40 -right-32 w-[520px] h-[420px] rounded-full bg-info/10 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 bg-halftone opacity-20" />

      <div className="relative max-w-6xl mx-auto">
        {/* CTA band */}
        <PremiumPanel a="#FFD60A" b="#FF2E88" watermark={Ticket} innerClassName="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-accent">Gates are open</span>
            <h3 className="font-comic text-3xl sm:text-5xl text-white uppercase tracking-wide leading-none drop-shadow-[3px_3px_0_#000]">
              Grab your <span className="text-primary">FlashPass</span> now
            </h3>
            <p className="text-sm text-text-muted">30-second checkout. Instant digital pass. Zero queues at the gate.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              to="/buy"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-primary text-black font-comic text-xl tracking-wide border-2 border-black shadow-[4px_4px_0_#000] hover:-translate-y-0.5 hover:shadow-[5px_6px_0_#000] active:translate-y-0.5 active:shadow-[2px_2px_0_#000] transition-all"
            >
              <Ticket className="w-5 h-5" /> Buy tickets
            </Link>
            <Link
              to="/my-ticket"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white/5 text-white font-comic text-xl tracking-wide border-2 border-white/20 shadow-[4px_4px_0_#000] hover:border-accent hover:text-accent hover:-translate-y-0.5 transition-all"
            >
              <QrCode className="w-5 h-5" /> My ticket
            </Link>
          </div>
        </PremiumPanel>

        {/* Columns */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-x-6 gap-y-10 mt-14 mb-12">
          {/* Brand & overview */}
          <div className="col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-11 h-11 bg-gradient-to-br from-primary to-exit border-2 border-black rounded-xl flex items-center justify-center shadow-[3px_3px_0_#000] -rotate-6">
                <Zap className="w-6 h-6 text-black fill-black" />
              </div>
              <span className="font-comic text-4xl text-primary tracking-wider drop-shadow-[3px_3px_0_#000]">FLASHPASS</span>
            </div>
            <p className="text-sm text-text-muted leading-relaxed max-w-sm">
              The high-throughput, anti-fraud event ticketing and gate ingress operating system. Built for comic-cons, music festivals, college fests and crowded venues.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-success/10 border border-success/40 font-mono text-[10px] font-bold uppercase tracking-wider text-success">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
              </span>
              All systems operational • 99.9% uptime target
            </div>
            {COMMUNITY_URL && (
              <a
                href={COMMUNITY_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 max-w-sm p-3 rounded-2xl bg-success/10 border-2 border-success/40 hover:border-success hover:-translate-y-0.5 transition-all"
              >
                <span className="w-10 h-10 rounded-xl bg-success text-black flex items-center justify-center border-2 border-black shadow-[2px_2px_0_#000] shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </span>
                <span>
                  <span className="block font-comic text-lg text-white tracking-wide leading-tight">Join our WhatsApp community</span>
                  <span className="block text-xs text-text-muted">First to know about new events & early-bird drops</span>
                </span>
              </a>
            )}
          </div>

          {[
            {
              title: 'Modules', icon: Layers, color: '#FFD60A',
              links: [
                ['/buy', 'Online Purchase (M1)'], ['/my-ticket', 'PWA Pass & PDF (M2)'], ['/my-ticket', 'Pass Recovery (M3)'],
                ['/cash', 'Venue Cash Token (M4)'], ['/pos', 'Box Office POS (M5)'], ['/gate', 'Gate Scanner (M6)'], ['/admin', 'Admin & Ledger (M7, M8)']
              ]
            },
            {
              title: 'Live demos', icon: Sparkles, color: '#FF2E88',
              links: [
                ['/buy', 'Ticket Checkout'], ['/cash', 'Cash Token Desk'], ['/gate', 'Gate Camera Scanner'],
                ['/pos', 'Cashier Keyboard POS'], ['/admin', 'Live Admin Dashboard'], ['/organizers', 'Host Your Event'], ['/staff', 'Staff Device Login']
              ]
            }
          ].map(({ title, icon: Icon, color, links }) => (
            <div key={title} className="space-y-3">
              <div className="flex items-center gap-2">
                <Icon className="w-4 h-4" style={{ color }} />
                <strong className="font-comic text-xl text-white uppercase tracking-wide leading-none">{title}</strong>
              </div>
              <div className="h-0.5 w-10 rounded-full" style={{ background: color }} />
              <ul className="space-y-2">
                {links.map(([to, label]) => (
                  <li key={label}>
                    <Link
                      to={to}
                      className="group/link inline-flex items-center gap-1 text-[13px] text-text-muted hover:text-white transition-colors"
                    >
                      <ChevronRight
                        className="w-3.5 h-3.5 -ml-1 opacity-0 -translate-x-1 group-hover/link:opacity-100 group-hover/link:translate-x-0 transition-all"
                        style={{ color }}
                      />
                      <span className="-ml-2.5 group-hover/link:ml-0 transition-all">{label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Architecture chips */}
          <div className="col-span-2 md:col-span-1 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-info" />
              <strong className="font-comic text-xl text-white uppercase tracking-wide leading-none">Architecture</strong>
            </div>
            <div className="h-0.5 w-10 rounded-full bg-info" />
            <div className="flex flex-wrap gap-1.5">
              {['HMAC-SHA256 Token', 'Atomic Anti-Passback', 'WebSocket (Socket.io)', 'MongoDB Replica Set', '90-Day PII Anonymization', 'WCAG AA Contrast Safe'].map((t) => (
                <span key={t} className="px-2 py-1 rounded-lg bg-info/10 border border-info/30 font-mono text-[10px] text-info/90 hover:bg-info/20 transition-colors">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Giant wordmark */}
        <div
          aria-hidden="true"
          className="font-comic text-[18vw] lg:text-[13rem] leading-[0.8] text-center tracking-wider select-none bg-gradient-to-b from-white/[0.09] to-transparent bg-clip-text text-transparent -mb-4"
        >
          FLASHPASS
        </div>

        {/* Support & Grievance desk (PayU / RBI compliance) */}
        <section aria-labelledby="footer-support" className="relative mt-6">
          <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-accent">Support &amp; Grievance</span>
              <h4 id="footer-support" className="font-comic text-2xl text-white uppercase tracking-wide leading-none mt-1">
                Bengal IT Hub <span className="text-primary">Pvt Ltd</span>
              </h4>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-text-muted">
              <Clock className="w-3.5 h-3.5 text-info" /> Replies within 24–48 hrs
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.6fr] gap-3">
            {[
              { href: 'mailto:bengalithub@gmail.com', icon: Mail, color: '#22D3EE', label: 'Email us', value: 'bengalithub@gmail.com' },
              { href: 'tel:+919230653975', icon: Phone, color: '#FFD60A', label: 'Call us', value: '+91 92306 53975' },
              {
                href: 'https://www.google.com/maps/search/?api=1&query=11+Hospital+Link+Rd+Santoshpur+Kolkata+700075',
                icon: MapPin, color: '#FF2E88', label: 'Registered office', external: true,
                value: '11, Hospital Link Rd, Eastern Park, Patwari Para, Santoshpur, Kolkata, West Bengal 700075, India'
              }
            ].map(({ href, icon: Icon, color, label, value, external }) => (
              <a
                key={label}
                href={href}
                {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
                style={{ '--c': color }}
                className="group/card relative flex items-start gap-3 p-3.5 rounded-2xl bg-white/[0.03] border-2 border-white/10 hover:border-[color:var(--c)] hover:bg-white/[0.06] hover:-translate-y-0.5 hover:shadow-[4px_4px_0_var(--c)] transition-all sm:last:col-span-2 lg:last:col-span-1"
              >
                <span
                  className="w-10 h-10 rounded-xl flex items-center justify-center border-2 border-black shadow-[2px_2px_0_#000] shrink-0 group-hover/card:-rotate-6 transition-transform"
                  style={{ background: color }}
                >
                  <Icon className="w-5 h-5 text-black" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color }}>{label}</span>
                  <span className="block text-[13px] text-white leading-snug mt-0.5 break-words">{value}</span>
                </span>
                <ArrowUpRight className="w-4 h-4 text-white/30 shrink-0 group-hover/card:text-[color:var(--c)] group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5 transition-all" />
              </a>
            ))}
          </div>
        </section>

        {/* Legal links */}
        <nav aria-label="Legal" className="relative mt-8 flex flex-wrap items-center justify-center gap-2.5">
          {[
            { to: '/privacy', label: 'Privacy Policy', icon: Shield, color: '#22D3EE' },
            { to: '/data-protection', label: 'Data Protection', icon: Lock, color: '#16A34A' },
            { to: '/terms', label: 'Terms & Conditions', icon: FileText, color: '#FFD60A' },
            { to: '/refund-policy', label: 'Refund Policy', icon: RotateCcw, color: '#FF2E88' }
          ].map(({ to, label, icon: Icon, color }) => (
            <Link
              key={to}
              to={to}
              style={{ '--c': color }}
              className="group/legal inline-flex items-center gap-2 pl-1.5 pr-3.5 py-1.5 rounded-full bg-white/[0.04] border-2 border-white/10 font-mono text-[11px] font-bold uppercase tracking-wider text-text-muted whitespace-nowrap hover:text-white hover:border-[color:var(--c)] hover:-translate-y-0.5 hover:shadow-[3px_3px_0_var(--c)] focus-visible:outline-none focus-visible:border-[color:var(--c)] focus-visible:text-white transition-all"
            >
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center bg-white/5 group-hover/legal:bg-[color:var(--c)] transition-colors"
              >
                <Icon className="w-3.5 h-3.5 text-[color:var(--c)] group-hover/legal:text-black transition-colors" />
              </span>
              {label}
            </Link>
          ))}
        </nav>

        {/* Bottom credits & copyright */}
        <div className="relative mt-8 pt-6">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4 font-mono text-[11px] text-text-muted text-center">
            <div>
              © 2026 <span className="text-primary font-bold">FlashPass</span> • Operated by <span className="text-white">Bengal IT Hub Pvt Ltd</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {[
                { icon: ShieldCheck, text: 'Secure payments', cls: 'text-success border-success/30 bg-success/10' },
                { icon: Lock, text: 'SSL encrypted', cls: 'text-info border-info/30 bg-info/10' },
                { icon: Heart, text: 'Made in Kolkata', cls: 'text-accent border-accent/30 bg-accent/10' }
              ].map(({ icon: Icon, text, cls }) => (
                <span key={text} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider ${cls}`}>
                  <Icon className="w-3 h-3" /> {text}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>Client showcase: <span className="text-white">Kolkata Comics Karnival 7.0</span></span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
