import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { api } from '../services/api';
import Header from '../components/common/Header';
import EventShowcaseCard, { formatDateRange } from '../components/landing/EventShowcaseCard';
import { eventPrice, eventPriceText } from '../utils/eventPrice';
import { stockInfo } from '../utils/stock';
import Magnetic, { MagneticGlow } from '../components/common/Magnetic';
import { STALL_OPTIONS, formatRupees } from '../utils/stalls';
import PartnerOfferCard from '../components/landing/PartnerOfferCard';
import InquiryModal from '../components/landing/InquiryModal';
import LeadModal from '../components/landing/LeadModal';
import SiteFooter from '../components/landing/SiteFooter';
import FaqSection from '../components/landing/FaqSection';
import { trackEvent } from '../utils/analytics';
import { SectionHeader, PremiumPanel, IconTile } from '../components/landing/Premium';
import { playSuccessChime } from '../utils/audioFeedback';
import {
  Zap, Ticket, ShieldCheck, QrCode, Users, ArrowRight, Sparkles, Flame, CheckCircle2, HelpCircle,
  ChevronRight, Radio, Megaphone, X, Building2, Store, Phone, Send, Check, HeartHandshake, Tag,
  Rocket, Mail, MessageCircle, FileText, Lock, WifiOff, Calendar, MapPin
} from 'lucide-react';

// three.js is heavy — load the 3D mascot in its own chunk
// If the 3D hero file can't load (weak network, offline), show an empty stage
// instead of letting the failed import blank the whole page
const AnimeHero3D = lazy(() => import('../components/landing/AnimeHero3D').catch(() => ({
  default: () => <div className="w-full h-full rounded-[2rem] bg-primary/5" aria-hidden="true" />
})));

// Shown in place of the event cards while they load: same outline as a card, shimmering blocks
function EventCardSkeleton() {
  const bar = 'bg-white/[0.07] animate-pulse';
  return (
    <div className="relative overflow-hidden rounded-[2rem] border-2 border-white/10 bg-surface/60 shadow-[6px_6px_0_#000]" role="status" aria-label="Loading events">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_370px]">
        <div className="space-y-4 p-5 sm:p-7">
          <div className="flex gap-2">
            <span className={`h-6 w-32 rounded-full ${bar}`} />
            <span className={`h-6 w-24 rounded-full ${bar}`} />
          </div>
          <span className={`block h-14 w-3/5 rounded-lg ${bar}`} />
          <span className={`block h-4 w-4/5 rounded-lg ${bar}`} />
          <div className="grid grid-cols-2 gap-3">
            <span className={`h-14 rounded-lg ${bar}`} />
            <span className={`h-14 rounded-lg ${bar}`} />
          </div>
          <span className={`block h-14 rounded-lg ${bar}`} />
          <span className={`block h-24 rounded-lg ${bar}`} />
        </div>
        <div className="flex flex-col items-center justify-center gap-4 border-t-2 border-dashed border-white/10 p-6 lg:border-l-2 lg:border-t-0">
          <span className={`h-24 w-24 rounded-full ${bar}`} />
          <span className={`h-12 w-full max-w-[260px] rounded-2xl ${bar}`} />
        </div>
      </div>
      {/* light sweep across the placeholder */}
      <span className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent animate-skeleton-sweep" aria-hidden="true" />
    </div>
  );
}

// Cheapest to dearest stall, e.g. ₹5K–30K
const shortRupees = (n) => (n >= 1000 ? `₹${+(n / 1000).toFixed(1)}K` : `₹${n}`);
const STALL_PRICES = STALL_OPTIONS.map((o) => o.priceRupees);
const STALL_PRICE_RANGE = `${shortRupees(Math.min(...STALL_PRICES))}–${shortRupees(Math.max(...STALL_PRICES)).slice(1)}`;

// Sponsor / stall offers rendered by PartnerOfferCard
const PARTNER_OFFERS = [
  {
    type: 'SPONSOR',
    icon: Building2,
    theme: { a: '#FFD60A', b: '#FB923C', text: '#FFD60A', ctaText: '#000' },
    badge: 'Brand visibility & ROI',
    kicker: 'Multi-tier packages',
    title: 'Become an official event sponsor',
    description: 'Put your brand in front of thousands of high-intent Gen-Z and pop-culture attendees with verified stage presence, digital pass branding, VIP hospitality and co-marketing.',
    stats: [
      { value: '1000s', label: 'Daily reach' },
      { value: 'Stage+Pass', label: 'Placements' },
      { value: '24h', label: 'Response' }
    ],
    perks: [
      { title: 'Prime stage & gate banners', text: 'High-density logo placement across the main cosplay runway, entrance arch & wristbands.' },
      { title: 'Logo on every digital FlashPass', text: 'Your brand showcased on every pass downloaded to attendee phones.' },
      { title: 'VIP access & direct admin channel', text: 'Dedicated organizer coordination, VIP lounge passes & backstage speaker invites.' }
    ],
    // Same packages as the inquiry form's tier list; tapping one opens the form with it chosen
    choicesLabel: 'Pick a package',
    choices: [
      { id: 'TITLE_SPONSOR', emoji: '👑', name: 'Title sponsor', sub: 'Main stage naming' },
      { id: 'POWERED_BY', emoji: '⚡', name: 'Powered by' },
      { id: 'ASSOCIATE_SPONSOR', emoji: '★', name: 'Associate' },
      { id: 'ADS_PROMOTION', emoji: '📢', name: 'Ads & promos' },
      { id: 'MERCH_PARTNER', emoji: '👕', name: 'Merch & lanyard' },
      { id: 'GAMING_ARENA', emoji: '🎮', name: 'Gaming arena' }
    ],
    presetKey: 'sponsorshipTier',
    cta: 'ENQUIRE FOR SPONSORSHIP',
    footnote: 'Direct notification to the event admin • Response within 24 hours'
  },
  {
    type: 'STALL',
    icon: Store,
    theme: { a: '#FF2E88', b: '#22D3EE', text: '#FF2E88', ctaText: '#fff' },
    badge: 'Direct commerce & audience',
    kicker: 'Limited spaces',
    title: 'Book creator & food stalls',
    description: 'Showcase indie art prints, comics, action figures, anime merch, apparel or food counters to enthusiastic crowds in guaranteed high-footfall zones.',
    stats: [
      // From the stall price list, so it always matches the chips below
      { value: STALL_PRICE_RANGE, label: `${STALL_OPTIONS.length} stall sizes` },
      { value: '2–4', label: 'Staff passes' },
      { value: 'Wi-Fi', label: 'Power & UPI' }
    ],
    perks: [
      { title: 'Curated artist alley & vendor zones', text: 'From half booths and standard booths to premium stalls and food counters: pick the size that fits.' },
      { title: 'Power, lighting & event Wi-Fi', text: 'Uninterrupted UPI payment support, lighting points & secure overnight storage.' },
      { title: 'Complimentary staff all-access passes', text: 'Every stall booking includes 2–4 complimentary exhibitor credentials.' }
    ],
    // The fixed stall price list (utils/stalls.js); tapping one opens the form with it chosen
    choicesLabel: 'Pick a stall · fixed prices',
    choices: STALL_OPTIONS.map((s) => {
      const m = s.label.match(/^(.*?)\s*\((.*)\)$/);
      return { id: s.id, emoji: s.emoji, name: m ? m[1] : s.label, sub: m ? m[2] : '', price: formatRupees(s.priceRupees) };
    }),
    presetKey: 'stallType',
    cta: 'BOOK AN EXHIBITION STALL',
    footnote: 'Stall inventory allocated on a first-come, first-approved basis'
  }
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [eventData, setEventData] = useState(null);
  const [allEvents, setAllEvents] = useState([]);
  // false until the event list request settles, so cards show placeholders instead of "no events"
  const [eventsLoaded, setEventsLoaded] = useState(false);
  const [tearing, setTearing] = useState(false);
  // A still image of the 3D scene shows at once; it fades out when the real
  // scene (three.js, a large download) has drawn its first frame
  const [hero3DReady, setHero3DReady] = useState(false);

  // Below lg the hero stacks into one column. There the 3D stage moves below the
  // event cards, so a phone reaches the ticket right after the headline.
  const [isWide, setIsWide] = useState(() => typeof window === 'undefined' || window.matchMedia('(min-width: 1024px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => setIsWide(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // The phone hero has its own big Book button; the pinned bottom bar waits until it scrolls away
  const heroBookRef = useRef(null);
  const [heroBookVisible, setHeroBookVisible] = useState(false);
  useEffect(() => {
    const el = heroBookRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHeroBookVisible(false);
      return undefined;
    }
    const io = new IntersectionObserver(([entry]) => setHeroBookVisible(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [isWide]);
  const [savedPass, setSavedPass] = useState(null);
  const [activeAnnouncementIdx, setActiveAnnouncementIdx] = useState(0);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  // Group / ambassador / organizer lead modal ('GROUP' | 'AMBASSADOR' | 'ORGANIZER' | null)
  const [leadType, setLeadType] = useState(null);
  const [affiliateCode, setAffiliateCode] = useState(null);

  // Sponsorship & Vendor Stall Booking Inquiries State
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  // Starts collapsed as a small pill so it never covers the hero CTAs
  const [floatingPartnerDismissed, setFloatingPartnerDismissed] = useState(true);
  const [inquiryType, setInquiryType] = useState('SPONSOR'); // 'SPONSOR' | 'STALL'
  const [inquirySelectedEventId, setInquirySelectedEventId] = useState('');
  const [inquiryForm, setInquiryForm] = useState({
    brandName: '',
    contactPerson: '',
    phone: '',
    email: '',
    category: '',
    stallType: 'STANDARD_BOOTH',
    sponsorshipTier: 'ASSOCIATE_SPONSOR',
    budget: '',
    priceNote: '',
    message: ''
  });
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState(null);
  const [inquiryError, setInquiryError] = useState(null);

  // preset pre-fills the form, e.g. { sponsorshipTier: 'TITLE_SPONSOR' } or { stallType: 'HALF_BOOTH' }
  const handleOpenInquiry = (type = 'SPONSOR', targetEventId = null, preset = null) => {
    setInquiryType(type);
    if (preset) setInquiryForm((f) => ({ ...f, ...preset }));
    const chosenEvent = targetEventId || eventData?.eventId || allEvents[0]?.eventId || 'platform';
    setInquirySelectedEventId(chosenEvent);
    setInquirySuccess(null);
    setInquiryError(null);
    setInquiryModalOpen(true);
  };

  const handleSubmitInquiry = async (e) => {
    e.preventDefault();
    setInquiryError(null);

    if (!inquiryForm.brandName.trim()) {
      setInquiryError('Brand / Organization name is required');
      return;
    }
    if (!inquiryForm.contactPerson.trim()) {
      setInquiryError('Contact person name is required');
      return;
    }
    const cleanPhone = inquiryForm.phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setInquiryError('Please enter a valid 10-digit mobile number');
      return;
    }

    setInquirySubmitting(true);
    try {
      const payload = {
        eventId: inquirySelectedEventId || eventData?.eventId || 'platform',
        type: inquiryType,
        brandName: inquiryForm.brandName.trim(),
        contactPerson: inquiryForm.contactPerson.trim(),
        phone: cleanPhone.slice(-10),
        email: inquiryForm.email.trim(),
        category: inquiryForm.category.trim(),
        stallType: inquiryType === 'STALL' ? inquiryForm.stallType : undefined,
        sponsorshipTier: inquiryType === 'SPONSOR' ? inquiryForm.sponsorshipTier : undefined,
        budget: inquiryForm.budget.trim(),
        priceNote: inquiryType === 'STALL' ? (inquiryForm.priceNote || '').trim() : undefined,
        message: inquiryForm.message.trim()
      };

      const res = await api.submitInquiry(payload);
      // API returns the inquiry summary directly; contact details come from the form for the receipt
      setInquirySuccess({ ...res, contactPerson: payload.contactPerson, phone: payload.phone });
      trackEvent('generate_lead', { lead_type: inquiryType });
      playSuccessChime();
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {}
    } catch (err) {
      setInquiryError(err.message || 'Failed to submit inquiry. Please try again.');
    } finally {
      setInquirySubmitting(false);
    }
  };

  useEffect(() => {
    // Check localStorage for existing pass
    try {
      const stored = localStorage.getItem('cc_active_pass');
      if (stored) {
        setSavedPass(JSON.parse(stored));
      }
    } catch (e) {}

    // Read ref parameter (Influencer / Ambassador Tracking)
    const searchParams = new URLSearchParams(window.location.search);
    const refParam = searchParams.get('ref');
    const eventIdParam = searchParams.get('eventId');
    if (refParam) {
      setAffiliateCode(refParam);
      localStorage.setItem('cc_affiliate_ref', refParam);
    }

    // Fetch dynamic event info from API
    api.getEventInfo(eventIdParam, refParam)
      .then(data => {
        setEventData(data);
        document.title = data?.name
          ? `FlashPass — ${data.name} Tickets & Passes`
          : 'FlashPass — Kolkata Comics Karnival 7.0 Tickets & Passes';
      })
      .catch(err => console.error(err));

    // Fetch all active events created by Super Admin
    api.getAllPublicEvents()
      .then(events => {
        setAllEvents(events);
        // A shared link (?eventId=...) lands on that event's ticket card
        if (eventIdParam && events?.some((e) => e.eventId === eventIdParam)) {
          setTimeout(() => goToEventCard(eventIdParam), 400);
        }
      })
      .catch(err => console.error('Failed to load all events', err))
      .finally(() => setEventsLoaded(true));
  }, []);

  // Auto-cycle announcements if multiple exist
  useEffect(() => {
    if (eventData?.liveAnnouncements && eventData.liveAnnouncements.length > 1) {
      const interval = setInterval(() => {
        setActiveAnnouncementIdx(prev => (prev + 1) % eventData.liveAnnouncements.length);
      }, 6000);
      return () => clearInterval(interval);
    }
  }, [eventData?.liveAnnouncements]);

  const pricing = eventData?.pricing || {
    basePriceRupees: '50.00',
    platformFeeRupees: '2.00',
    totalPriceRupees: '52.00'
  };

  const badgeText = eventData?.todayBadge || '3-DAY ALL ACCESS';

  // Event promoted by the mobile sticky buy bar: first one currently selling

  // schema.org Event markup so search engines can show rich event results
  useEffect(() => {
    if (allEvents.length === 0) return undefined;
    const data = allEvents
      .map((ev) => {
        const dates = (ev.eventDays || []).map((d) => d.date).filter(Boolean).sort();
        if (dates.length === 0) return null;
        return {
          '@context': 'https://schema.org',
          '@type': 'Event',
          name: ev.name,
          description: ev.announcementText || undefined,
          startDate: dates[0],
          endDate: dates[dates.length - 1],
          eventStatus: 'https://schema.org/EventScheduled',
          eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
          location: { '@type': 'Place', name: ev.venue, address: ev.venue },
          offers: {
            '@type': 'Offer',
            url: `${window.location.origin}/buy?eventId=${ev.eventId}`,
            price: ev.totalPriceRupees,
            priceCurrency: 'INR',
            availability: ev.onlineSalesEnabled !== false ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut'
          }
        };
      })
      .filter(Boolean);
    if (data.length === 0) return undefined;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(data);
    document.head.appendChild(script);
    return () => script.remove();
  }, [allEvents]);

  const heroStage = (
    <div className="hero-stage relative min-w-0 order-2">
      <Suspense fallback={null}>
        <AnimeHero3D onReady={() => setHero3DReady(true)} />
      </Suspense>
      <img
        src="/hero-poster.webp"
        alt=""
        aria-hidden="true"
        width="722"
        height="705"
        fetchpriority="high"
        className={`absolute inset-0 w-full h-full object-contain pointer-events-none transition-opacity duration-500 ${hero3DReady ? 'opacity-0' : 'opacity-100'}`}
      />
    </div>
  );

  // One event on sale: its phone booking bar stays pinned on the whole page
  const pinBookingBar = allEvents.length === 1;

  // Sponsorship proposal PDF of the event the page is about (shown on the sponsor card)
  const sponsorProposal = ((eventData?.eventId && allEvents.find((e) => e.eventId === eventData.eventId)) || allEvents[0])?.sponsorshipProposal || null;

  // ---------- Phone hero: one big ticket-style Book button, the rest kept small ----------
  const featured = allEvents.find((e) => e.onlineSalesEnabled !== false) || allEvents[0] || null;
  const featuredPrice = featured ? eventPrice(featured) : null;
  const featuredDates = featured ? formatDateRange(featured.eventDays) : null;
  const groupBookingOff = eventData?.eventId === 'kolkata-comics-karnival-7-0';
  const hasAnnouncements = eventData?.liveAnnouncements?.length > 0;
  const multiEvents = allEvents.length > 1;
  const fromPrice = allEvents.length ? Math.min(...allEvents.map((e) => eventPrice(e).totalAmountNum)) : 0;
  const fromPriceLabel = fromPrice % 1 ? fromPrice.toFixed(2) : String(fromPrice);
  // Take the visitor to an event's ticket card (or the whole list) and make the card glow for a
  // moment, so it's obvious where they landed. Booking itself happens on the card.
  const goToEventCard = (eventId) => {
    const card = eventId ? document.getElementById(`event-${eventId}`) : null;
    const target = card || document.getElementById('live-events');
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (card) {
      card.classList.remove('card-spotlight');
      void card.offsetWidth; // restart the animation on repeat clicks
      card.classList.add('card-spotlight');
      setTimeout(() => card.classList.remove('card-spotlight'), 2800);
    }
  };
  // Book Pass: the ticket's stub tears off with a burst of confetti, then the page scrolls to the card
  const heroBook = () => {
    const target = multiEvents ? null : featured?.eventId;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || tearing) return goToEventCard(target);
    setTearing(true);
    trackEvent('hero_book_click', { event_id: target || 'all' });
    const r = heroBookRef.current?.getBoundingClientRect();
    setTimeout(() => {
      if (!r) return;
      try {
        confetti({
          particleCount: 70,
          spread: 75,
          startVelocity: 32,
          scalar: 0.9,
          ticks: 140,
          origin: { x: (r.right - 48) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight },
          colors: ['#FFD60A', '#FF2E88', '#22D3EE', '#22E58B', '#FFFFFF']
        });
      } catch {}
    }, 260);
    setTimeout(() => goToEventCard(target), 650);
    setTimeout(() => setTearing(false), 1500);
  };

  // Low stock warning above the Book button
  const featuredStock = featuredPrice?.soloTier ? stockInfo(featuredPrice.soloTier.capacity, featuredPrice.soloTier.soldCount) : null;

  // Same hero on every screen; desktop adds the longer FlashPass paragraph and larger type
  const heroContent = (
    <div className="space-y-5 lg:space-y-6 text-left max-w-2xl mx-auto lg:mx-0">
      {/* Event name + LIVE chip on one line */}
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full border-2 border-primary/70 bg-surface-2 px-3 py-1 shadow-[2px_2px_0_#000]">
          <Zap className="w-3.5 h-3.5 shrink-0 text-primary fill-primary" />
          <span className="truncate font-mono text-[10px] lg:text-xs font-bold uppercase tracking-wider text-primary">
            {featured?.name || 'Instant event passes'}
          </span>
        </span>
        {!isWide && hasAnnouncements && announcementDismissed && (
          <button
            type="button"
            onClick={() => setAnnouncementDismissed(false)}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-full border-2 border-accent bg-[#0F0F1E] px-2.5 py-1 font-comic text-xs tracking-wider text-white shadow-[2px_2px_0_#000,0_0_14px_rgba(255,46,136,0.45)]"
            title="Re-open live announcements"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            LIVE
          </button>
        )}
      </div>

      <h1 className="font-comic text-[clamp(2rem,9.2vw,2.9rem)] lg:text-[clamp(2.8rem,4.6vw,4.25rem)] leading-[0.95] tracking-wide text-text drop-shadow-[3px_3px_0_#000]">
        ZERO GATE QUEUES.<br />
        <span className="text-primary">ZERO SCREENSHOT FRAUD.</span><br />
        <span className="mt-1.5 inline-block -rotate-1 rounded-lg border-2 border-black bg-accent px-2 pt-0.5 text-white shadow-[3px_3px_0_#000]">
          ZERO DELIVERY FEES.
        </span>
      </h1>

      {isWide ? (
        <p className="text-base leading-relaxed text-text-muted">
          FlashPass is the complete operating system engineered for physical conventions, festivals, expos, and crowded stadiums. Designed with <strong className="text-white">atomic anti-passback ingress</strong>, <strong className="text-white">instant UPI checkout</strong>, <strong className="text-white">10-second cash counters</strong>, and <strong className="text-white">real-time financial virtual ledgers</strong>.
        </p>
      ) : (
        <p className="text-[15px] leading-snug text-text-muted">
          Get your pass in <strong className="text-white">30 seconds</strong> with UPI. No app, no printing — just scan &amp; walk in.
        </p>
      )}

      {/* How the pass reaches you */}
      <div className="flex items-center gap-2">
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Pass via</span>
        {[
          [Mail, 'Email', 'text-primary border-primary/50'],
          [MessageCircle, 'WhatsApp', 'text-success border-success/50'],
          [FileText, 'PDF', 'text-info border-info/50']
        ].map(([Icon, label, tone]) => (
          <span key={label} className={`inline-flex items-center gap-1 rounded-lg border bg-surface-2/80 px-2 py-1 font-mono text-[11px] font-bold ${tone}`}>
            <Icon className="w-3.5 h-3.5" /> {label}
          </span>
        ))}
      </div>

      {/* Low stock warning: only when the single ticket type is running out */}
      {!multiEvents && featuredStock?.low && (
        <div className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wide">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-black bg-danger px-2.5 py-1 text-white shadow-[2px_2px_0_#000] animate-pulse">
            Only {featuredStock.left} left!
          </span>
        </div>
      )}

      {/* The one big action: a ticket stub that tears off when tapped (leans toward the mouse on desktop) */}
      <Magnetic className="w-full lg:max-w-xl">
      <button
        type="button"
        ref={heroBookRef}
        onClick={heroBook}
        className={`kck-shine animate-neon-glow relative w-full overflow-hidden rounded-2xl border-[3px] border-black bg-primary text-left text-black shadow-[5px_5px_0_#000] transition-all active:translate-y-0.5 active:shadow-[2px_2px_0_#000] touch-manipulation ${tearing ? 'ticket-tearing' : ''}`}
      >
        <span className="flex items-stretch">
          <span className="ticket-main min-w-0 flex-1 px-4 py-3">
            <span className="flex items-center gap-2 font-display text-[1.95rem] lg:text-[2.3rem] leading-none tracking-[0.08em]">
              <Ticket className="w-6 h-6 shrink-0 -rotate-12" />
              {multiEvents ? `${allEvents.length} EVENTS LIVE` : (featured || !eventsLoaded) ? 'BOOK PASS' : 'SEE EVENTS'}
            </span>
            {!eventsLoaded && (
              <span className="mt-2 block h-2.5 w-3/4 rounded-full bg-black/15 animate-pulse" aria-hidden="true" />
            )}
            {multiEvents ? (
              <span className="mt-1.5 block truncate font-mono text-[10px] font-bold uppercase tracking-wide text-black/70">
                {allEvents.map((e) => e.name).join(' · ')}
              </span>
            ) : featured && (featuredDates || featured.venue) && (
              <span className="mt-1.5 flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wide text-black/70">
                {featuredDates && <><Calendar className="w-3 h-3 shrink-0" /><span className="shrink-0">{featuredDates}</span></>}
                {featured.venue && <><MapPin className="ml-1 w-3 h-3 shrink-0" /><span className="truncate">{featured.venue}</span></>}
              </span>
            )}
          </span>
          <span className="my-2 border-l-2 border-dashed border-black/40" aria-hidden="true" />
          <span className="ticket-stub flex w-24 shrink-0 flex-col items-center justify-center bg-black/10">
            {featured ? (
              <>
                <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-black/70">{multiEvents || featuredPrice.isFrom ? 'from' : 'per pass'}</span>
                <span className="font-display text-[2.15rem] leading-none tracking-wider">₹{multiEvents ? fromPriceLabel : featuredPrice.priceLabel}</span>
              </>
            ) : !eventsLoaded ? (
              <span className="h-8 w-12 rounded-lg bg-black/15 animate-pulse" aria-hidden="true" />
            ) : (
              <ArrowRight className="w-7 h-7" />
            )}
          </span>
        </span>
        <MagneticGlow size={220} color="rgba(255,255,255,0.8)" />
        {/* Ticket notches */}
        <span className="pointer-events-none absolute right-24 -top-3 h-5 w-5 translate-x-1/2 rounded-full border-[3px] border-black bg-bg" aria-hidden="true" />
        <span className="pointer-events-none absolute right-24 -bottom-3 h-5 w-5 translate-x-1/2 rounded-full border-[3px] border-black bg-bg" aria-hidden="true" />
      </button>
      </Magnetic>

      {/* Everything else, kept smaller than Book Pass but loud: solid colour comic stickers */}
      <div className={`grid gap-3 lg:max-w-xl ${groupBookingOff ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'}`}>
        {[
          { icon: HeartHandshake, label: 'Sponsor', sub: 'Brand reach', color: '#FF2E88', tilt: '-rotate-2', onClick: () => handleOpenInquiry('SPONSOR') },
          { icon: Store, label: 'Stall', sub: 'Sell merch', color: '#22E58B', tilt: 'rotate-1', onClick: () => handleOpenInquiry('STALL') },
          !groupBookingOff && { icon: Users, label: 'Group', sub: 'Squad deals', color: '#22D3EE', tilt: '-rotate-1', onClick: () => setLeadType('GROUP') },
          { icon: Rocket, label: 'Host event', short: 'Host', sub: 'Your event', color: '#FF9F1C', tilt: 'rotate-2', onClick: () => navigate('/organizers') }
        ].filter(Boolean).map(({ icon: Icon, label, short, sub, color, tilt, onClick }) => (
          <Magnetic key={label} className="min-w-0" maxX={6} maxY={5} radius={30}>
          <button
            type="button"
            onClick={onClick}
            className={`group relative w-full h-full min-w-0 overflow-hidden rounded-2xl border-[3px] border-black px-1.5 py-2 text-black shadow-[4px_4px_0_#000] transition-all duration-200 ${tilt} hover:rotate-0 hover:-translate-y-1 hover:shadow-[6px_6px_0_#000] active:translate-y-0.5 active:shadow-[2px_2px_0_#000]`}
            style={{ background: `linear-gradient(160deg, ${color}, ${color} 55%, color-mix(in srgb, ${color} 70%, #000))` }}
          >
            {/* halftone dots + shine, like a printed sticker */}
            <span
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1.2px)', backgroundSize: '6px 6px' }}
              aria-hidden="true"
            />
            <span className="pointer-events-none absolute -left-1/2 top-0 h-full w-1/2 -skew-x-12 bg-white/40 transition-transform duration-500 group-hover:translate-x-[300%]" aria-hidden="true" />
            <span className="relative flex flex-col items-center leading-none">
              <span className="flex items-center gap-1.5 whitespace-nowrap font-display text-xl tracking-wider uppercase">
                <Icon className="w-[18px] h-[18px] shrink-0 transition-transform duration-200 group-hover:-rotate-12 group-hover:scale-110" strokeWidth={2.75} />
                {short ? (
                  <>
                    <span className="min-[400px]:hidden">{short}</span>
                    <span className="hidden min-[400px]:inline">{label}</span>
                  </>
                ) : label}
              </span>
              <span className="mt-1 whitespace-nowrap font-mono text-[9px] font-extrabold uppercase tracking-wider text-black/70">{sub}</span>
            </span>
            <MagneticGlow size={110} color="rgba(255,255,255,0.45)" />
          </button>
          </Magnetic>
        ))}
      </div>

      {/* Trust row: three promises with solid colour badges */}
      <div className="grid grid-cols-3 divide-x-2 divide-dashed divide-white/15 overflow-hidden rounded-2xl border-2 border-white/15 bg-[#12122a]/90 shadow-[4px_4px_0_#000] lg:max-w-xl">
        {[
          [Zap, '30 sec', 'checkout', '#FFD60A'],
          [Lock, 'Secure', 'UPI pay', '#22E58B'],
          [WifiOff, 'Offline', 'pass works', '#22D3EE']
        ].map(([Icon, title, sub, c]) => (
          <div key={title} className="flex items-center justify-center gap-2 px-1 py-2.5">
            <span
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-black"
              style={{ background: c, boxShadow: `0 0 16px -2px ${c}` }}
            >
              <Icon className="w-4 h-4 text-black" strokeWidth={2.75} />
            </span>
            <span className="min-w-0 leading-none">
              <span className="block font-comic text-base tracking-wide" style={{ color: c }}>{title}</span>
              <span className="mt-0.5 block truncate font-mono text-[9px] font-bold uppercase tracking-wider text-white/70">{sub}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className={`landing-page min-h-screen bg-bg text-text flex flex-col selection:bg-primary selection:text-black ${pinBookingBar ? 'pb-24 md:pb-0' : ''}`}>
      <Header />

      {/* 1. Continuous Live Ticker Tape (Marquee Animation) */}
      <div className="bg-primary text-black border-b-2 border-black font-mono text-[11px] font-bold py-1.5 overflow-hidden select-none">
        <div className="animate-marquee flex items-center gap-8 whitespace-nowrap">
          <span>⚡ FLASHPASS v2.0 • HIGH-SPEED EVENT INGRESS ENGINE</span>
          <span>★ LIVE EVENT TICKETING • KOLKATA</span>
          <span>🚫 ATOMIC ANTI-PASSBACK (ZERO SCREENSHOT FRAUD)</span>
          <span>💸 ₹0 SMS/WHATSAPP BILLS (CLIENT-SIDE VECTOR EXPORT)</span>
          <span>📱 PWA OFFLINE CAPABLE (WORKS WITHOUT VENUE CELL RECEPTION)</span>
          <span>⏱️ SUB-500ms CAMERA SCANNING WITH AUDIO FEEDBACK</span>
          <span>⌨️ 10-SECOND BOX OFFICE POS (KEYBOARD-FIRST)</span>
          <span>👑 REAL-TIME FINANCIAL VIRTUAL LEDGER & PIN SECURITY</span>
          <span>☁️ 100% COMPATIBLE: AWS EC2 / DOCKER & CPANEL PASSENGER</span>
          {/* Duplicate set for seamless continuous loop */}
          <span>⚡ FLASHPASS v2.0 • HIGH-SPEED EVENT INGRESS ENGINE</span>
          <span>★ LIVE EVENT TICKETING • KOLKATA</span>
          <span>🚫 ATOMIC ANTI-PASSBACK (ZERO SCREENSHOT FRAUD)</span>
          <span>💸 ₹0 SMS/WHATSAPP BILLS (CLIENT-SIDE VECTOR EXPORT)</span>
          <span>📱 PWA OFFLINE CAPABLE (WORKS WITHOUT VENUE CELL RECEPTION)</span>
        </div>
      </div>

      {/* Ambassador / Influencer Referral Banner */}
      {(eventData?.ambassador || affiliateCode) && (
        <div className="bg-[#00F5A0]/10 border-b-2 border-[#00F5A0]/50 px-4 py-2">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#00F5A0]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#00F5A0]" />
              <span>
                Referred by Ambassador: <strong>{eventData?.ambassador?.name || affiliateCode}</strong>! Special community perks unlocked.
              </span>
            </div>
            <span className="bg-[#00F5A0]/20 text-[#00F5A0] px-2 py-0.5 rounded font-bold uppercase text-[10px] border border-[#00F5A0]/40">
              Verified Invite
            </span>
          </div>
        </div>
      )}

      {/* Floating Dynamic Island Live Broadcast HUD (Shifted to Floating Bottom-Center with Gentle Bobbing & Neon Glow) */}
      {eventData?.liveAnnouncements && eventData.liveAnnouncements.length > 0 && (
        <>
          {!announcementDismissed ? (
            <aside
              aria-label="Live Announcement"
              className="live-announcement relative mx-4 my-3 sm:mx-6 xl:fixed xl:bottom-6 xl:right-6 xl:m-0 xl:w-[360px] z-30 pointer-events-none"
            >
              <div className="pointer-events-auto relative group">
                {/* Luminous Neon Gradient Aura (Floating Energy Glow) */}
                <div className="absolute -inset-1 bg-gradient-to-r from-accent via-primary to-info rounded-2xl blur-lg opacity-50 group-hover:opacity-90 transition-opacity duration-500 animate-glow-pulse" />

                {/* Compact Toast Card */}
                <div className="relative bg-[#0F0F1E]/95 backdrop-blur-2xl border-2 border-accent/90 rounded-2xl p-3 shadow-[0_12px_40px_-5px_rgba(255,46,136,0.4),4px_4px_0_#000000] flex items-start gap-3 overflow-hidden">
                  {/* Subtle Scanline Shimmer Sweep */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent pointer-events-none -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />

                  {/* Left: Electric Radar Beacon */}
                  <div className="relative flex items-center justify-center w-8 h-8 shrink-0 rounded-xl bg-accent/20 border-2 border-accent text-accent shadow-[2px_2px_0_#000]">
                    <Radio className="w-4 h-4 animate-pulse" />
                    <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-accent shadow-[0_0_8px_#FF2E88]"></span>
                    </span>
                  </div>

                  {/* Center: Live Tag + Announcement Text */}
                  <div className="flex-1 min-w-0">
                    <span className="font-comic text-xs tracking-wider text-accent uppercase drop-shadow-[1px_1px_0_#000]">
                      LIVE STAGE • NOW
                    </span>
                    <p className="font-sans font-semibold text-xs text-text leading-snug xl:line-clamp-2">
                      {eventData.liveAnnouncements[activeAnnouncementIdx]?.text || eventData.liveAnnouncements[0].text}
                    </p>
                  </div>

                  {/* Right: Pager Dots & Dismiss Close Button */}
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    {eventData.liveAnnouncements.length > 1 && (
                      <div className="hidden sm:flex items-center gap-1 bg-surface-2/80 px-1.5 py-1 rounded-lg border border-border order-2">
                        {eventData.liveAnnouncements.map((_, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setActiveAnnouncementIdx(i)}
                            className={`w-2 h-2 rounded-full transition-all ${
                              i === activeAnnouncementIdx
                                ? 'bg-accent w-4'
                                : 'bg-text-muted/40 hover:bg-text-muted'
                            }`}
                            title={`Announcement ${i + 1}`}
                          />
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setAnnouncementDismissed(true)}
                      className="p-1.5 rounded-xl bg-surface-2/80 hover:bg-accent hover:text-white border border-border text-text-muted transition-all shadow-[1px_1px_0_#000]"
                      title="Dismiss announcement"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                </div>
              </div>
            </aside>
          ) : isWide && (
            /* Collapsed Floating Radar Beacon in Bottom-Right Corner (phones: a LIVE chip in the hero) */
            <button
              type="button"
              onClick={() => setAnnouncementDismissed(false)}
              className="relative self-end mx-4 my-3 xl:fixed xl:bottom-6 xl:right-6 xl:m-0 z-30 p-2.5 sm:px-3.5 sm:py-2 bg-[#0F0F1E]/95 hover:bg-surface-2 border-2 border-accent text-accent rounded-2xl shadow-[0_8px_25px_rgba(255,46,136,0.35),3px_3px_0_#000] flex items-center gap-2 font-mono text-xs font-bold transition-all hover:scale-105 animate-float-gentle group"
              title="Re-open Live Broadcast"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-accent"></span>
              </span>
              <Radio className="w-4 h-4 text-accent animate-pulse" />
              <span className="font-comic text-xs uppercase tracking-wider hidden sm:inline text-white group-hover:text-accent">
                LIVE STAGE FEED
              </span>
            </button>
          )}
        </>
      )}

      {/* 2. Hero Section with Motion Animations */}
      <section className="landing-hero relative overflow-hidden pt-6 sm:pt-8 pb-10 sm:pb-14 px-4 sm:px-6 border-b-2 border-border/60 bg-halftone">
        {/* Ambient color glows */}
        <div className="pointer-events-none absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 right-0 w-[520px] h-[520px] rounded-full bg-accent/10 blur-3xl" />

        <div className="relative max-w-7xl mx-auto grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-6 lg:gap-4 items-center">
          {/* 3D Anime Mascot Stage (desktop: beside the headline; phones: below the events) */}
          {isWide && heroStage}

        <div className="min-w-0 order-1 text-center lg:text-left space-y-4 sm:space-y-5">
          {/* Saved Pass Quick Card (If user has an active pass) */}
          {savedPass && (
            <Link
              to={`/pass/${savedPass.orderId}`}
              className="group relative flex items-stretch max-w-md mx-auto lg:mx-0 text-left bg-surface border-2 border-primary rounded-2xl shadow-[4px_4px_0_#000] hover:shadow-[6px_6px_0_#FFD60A] hover:-translate-y-0.5 transition-all overflow-hidden"
            >
              <div className="flex items-center justify-center px-3.5 bg-primary">
                <Ticket className="w-6 h-6 text-black group-hover:rotate-12 transition-transform" />
              </div>
              <div className="flex-1 min-w-0 px-4 py-2.5 border-r-2 border-dashed border-primary/40">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-success uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                  Your pass is ready
                </div>
                <div className="font-mono text-sm font-bold text-text truncate">{savedPass.orderId}</div>
              </div>
              <div className="flex items-center gap-1 px-4 font-comic text-lg tracking-wide text-primary whitespace-nowrap">
                OPEN
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          )}

          {heroContent}

          {/* Quick Direct Pass Buttons for Multiple Running Events */}
          {multiEvents && (
            <div className="pt-4 max-w-2xl mx-auto lg:mx-0 text-left">
              <span className="mb-2 flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">
                <Flame className="w-3.5 h-3.5 text-accent" /> Pick your event
              </span>
              {/* Swipe on phones, wrap on desktop; each opens that event's ticket card */}
              <div className="-mx-4 px-4 lg:mx-0 lg:px-0 flex gap-2.5 overflow-x-auto lg:flex-wrap snap-x pb-1 [scrollbar-width:none]">
                {allEvents.map((ev, i) => {
                  const dates = formatDateRange(ev.eventDays);
                  return (
                    <button
                      key={ev.eventId || i}
                      type="button"
                      onClick={() => goToEventCard(ev.eventId)}
                      className="group snap-start shrink-0 flex items-stretch overflow-hidden rounded-xl border-2 border-border bg-surface-2 text-left shadow-[3px_3px_0_#000] transition-all hover:-translate-y-0.5 hover:border-primary cursor-pointer"
                    >
                      <span className="min-w-0 max-w-[12rem] px-3 py-2">
                        <span className="block truncate font-comic text-base tracking-wide text-text group-hover:text-primary">{ev.name}</span>
                        {dates && <span className="block font-mono text-[10px] font-bold uppercase text-text-muted">{dates}</span>}
                      </span>
                      <span className="flex items-center gap-1 border-l-2 border-dashed border-border bg-primary/10 px-3 font-comic text-lg text-primary">
                        {eventPriceText(ev)}
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        </div>
      </section>

      {/* 3. Live Client Events Showcase Powered by FlashPass */}
      <section id="live-events" className="relative py-10 sm:py-16 px-4 sm:px-6 border-b-2 border-border/60 overflow-hidden">
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[400px] rounded-full bg-accent/10 blur-3xl" />
        <div className="relative max-w-6xl mx-auto">
          {/* Section header */}
          <div className="text-center mb-6 sm:mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-2 border-2 border-accent/60 font-mono text-[11px] font-bold text-accent uppercase tracking-wider shadow-[2px_2px_0_#000]">
              <span className="relative flex w-2 h-2">
                <span className="absolute inline-flex w-full h-full rounded-full bg-accent opacity-75 animate-ping" />
                <span className="relative inline-flex w-2 h-2 rounded-full bg-accent" />
              </span>
              {allEvents.length || 1} {(allEvents.length || 1) === 1 ? 'event' : 'events'} live in production
            </span>
            <h2 className="font-comic text-4xl sm:text-6xl text-white tracking-wide uppercase drop-shadow-[4px_4px_0_#000]">
              Live events <span className="text-primary">powered by</span> <span className="text-accent">FlashPass</span>
            </h2>
            <p className="text-sm text-text-muted max-w-xl mx-auto">
              Grab your digital pass in 30 seconds — instant UPI checkout, offline-ready passes and zero gate queues.
            </p>
          </div>

          <div className="space-y-6 sm:space-y-10">
            {/* Only real events are shown; with none on sale the section says so. */}
            {!eventsLoaded && <EventCardSkeleton />}
            {eventsLoaded && allEvents.length === 0 && (
              <p className="text-center font-mono text-sm text-text-muted py-10">No events are on sale right now. Check back soon.</p>
            )}
            {allEvents.map((ev, idx) => (
              <EventShowcaseCard
                key={ev.eventId || idx}
                ev={ev}
                index={idx}
                affiliateCode={affiliateCode}
                onInquiry={handleOpenInquiry}
                pinBookingBar={pinBookingBar && !heroBookVisible}
              />
            ))}
          </div>
        </div>
      </section>

      {!isWide && (
        <section className="relative py-6 px-4 sm:px-6 border-b-2 border-border/60 overflow-hidden bg-halftone">
          {heroStage}
        </section>
      )}

      {/* 3.5. SPONSORSHIPS & EXHIBITION STALLS SHOWCASE */}
      <section id="partnerships" className="relative py-10 sm:py-16 px-4 sm:px-6 border-b-2 border-border/60 overflow-hidden">
        <div className="pointer-events-none absolute -top-24 left-1/4 w-[500px] h-[400px] rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 w-[500px] h-[400px] rounded-full bg-accent/10 blur-3xl" />

        <div className="relative max-w-6xl mx-auto">
          {/* Section header */}
          <div className="text-center mb-6 sm:mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-2 border-2 border-primary/60 font-mono text-[11px] font-bold text-primary uppercase tracking-wider shadow-[2px_2px_0_#000]">
              <Sparkles className="w-3.5 h-3.5" /> Partnership & exhibitor opportunities
            </span>
            <h2 className="font-comic text-4xl sm:text-6xl text-white tracking-wide uppercase drop-shadow-[4px_4px_0_#000]">
              Grow your brand with <span className="text-primary">massive</span> <span className="text-accent">footfall</span>
            </h2>
            <p className="text-sm text-text-muted max-w-xl mx-auto">
              Prime stage sponsorship or a high-converting stall for art, merch & food — send an inquiry straight to the event organizers.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {PARTNER_OFFERS.map((offer) => (
              <PartnerOfferCard
                key={offer.type}
                offer={offer}
                proposal={offer.type === 'SPONSOR' ? sponsorProposal : null}
                onClick={() => handleOpenInquiry(offer.type)}
                onPick={(id) => handleOpenInquiry(offer.type, null, { [offer.presetKey]: id })}
              />
            ))}
          </div>

          {/* How it works */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { icon: Send, title: 'Send inquiry', text: 'Takes under a minute — brand, contact & budget.', color: 'text-primary' },
              { icon: ShieldCheck, title: 'Organizer review', text: 'The event admin is notified directly and evaluates it.', color: 'text-info' },
              { icon: Phone, title: 'Confirmed on WhatsApp', text: 'Hear back within 24 hours with next steps.', color: 'text-accent' }
            ].map(({ icon: Icon, title, text, color }, i) => (
              <div key={title} className="flex items-start gap-3 p-4 rounded-2xl bg-surface/80 border-2 border-border shadow-[4px_4px_0_#000]">
                <div className="relative w-10 h-10 rounded-xl bg-surface-2 border border-border flex items-center justify-center shrink-0">
                  <Icon className={`w-5 h-5 ${color}`} />
                  <span className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-white text-black font-mono text-[10px] font-bold flex items-center justify-center border-2 border-black">{i + 1}</span>
                </div>
                <div>
                  <div className="font-comic text-lg text-white uppercase tracking-wide leading-tight">{title}</div>
                  <div className="text-xs text-text-muted">{text}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Squad: group bookings & ambassador program */}
      <section className="relative py-10 sm:py-16 px-4 sm:px-6 border-b-2 border-border/60 overflow-hidden">
        <div className="pointer-events-none absolute top-10 -left-40 w-[560px] h-[420px] rounded-full bg-info/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 -right-40 w-[560px] h-[420px] rounded-full bg-accent/10 blur-3xl" />
        <div className="relative max-w-6xl mx-auto">
          <SectionHeader
            icon={Users}
            tone="info"
            eyebrow="Better together"
            title={<>Bring the <span className="text-info">squad</span>, earn with your <span className="text-accent">crew</span></>}
            subtitle="Book for your whole group in one go — or spread the word and earn on every pass your community buys."
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[
              {
                type: 'GROUP', a: '#22D3EE', b: '#16A34A', icon: Users, kicker: '10+ people', title: 'Group & college booking',
                text: 'College clubs, cosplay crews, office teams — get one custom quote from the organizer for the whole group.',
                perks: ['One booking for everyone', 'Custom group quote', 'Single WhatsApp contact'],
                cta: 'Get group quote', btn: 'bg-info text-black',
                disabled: eventData?.eventId === 'kolkata-comics-karnival-7-0'
              },
              {
                type: 'AMBASSADOR', a: '#FF2E88', b: '#FFD60A', icon: Megaphone, kicker: 'Creators & college reps', title: 'Become an ambassador',
                text: 'Get your own referral link. Every pass bought through it earns you commission — tracked live by the organizer.',
                perks: ['Personal referral link', 'Commission per pass', 'Live sales tracking'],
                cta: 'Apply now', btn: 'bg-accent text-white',
                disabled: false
              }
            ].map((c) => (
              <PremiumPanel key={c.type} a={c.a} b={c.b} watermark={c.icon} innerClassName={`p-6 sm:p-8 flex flex-col gap-5 ${c.disabled ? 'opacity-65' : ''}`}>
                <div className="flex items-center gap-3">
                  <IconTile icon={c.icon} a={c.a} b={c.b} />
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: c.a }}>{c.kicker}</span>
                    <h3 className="font-comic text-3xl text-white uppercase tracking-wide leading-none">{c.title}</h3>
                  </div>
                </div>
                <p className="text-sm text-text-muted leading-relaxed">{c.text}</p>
                <div className="grid grid-cols-3 gap-2">
                  {c.perks.map((p) => (
                    <div key={p} className="rounded-xl bg-white/[0.04] border border-white/10 p-3 text-center">
                      <CheckCircle2 className="w-4 h-4 mx-auto mb-1" style={{ color: c.a }} />
                      <span className="text-[11px] text-text leading-tight block">{p}</span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={c.disabled}
                  onClick={() => { if (!c.disabled) setLeadType(c.type); }}
                  className={`mt-auto inline-flex items-center justify-center gap-2 py-3.5 rounded-xl font-comic text-xl tracking-wide border-2 border-black shadow-[4px_4px_0_#000] transition-all ${c.disabled ? 'bg-white/10 text-text-muted cursor-not-allowed opacity-70' : `hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0.5 active:shadow-[2px_2px_0_#000] cursor-pointer ${c.btn}`}`}
                >
                  {c.disabled ? 'Disabled for this event' : <>{c.cta} <ArrowRight className="w-5 h-5" /></>}
                </button>
              </PremiumPanel>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FAQ */}
      <FaqSection />

      {/* 6. Organizer teaser (full pitch lives on /organizers) */}
      <section className="relative py-10 sm:py-16 px-4 sm:px-6 overflow-hidden">
        <div className="relative max-w-6xl mx-auto">
          <PremiumPanel a="#FFD60A" b="#22D3EE" watermark={Rocket} innerClassName="p-6 sm:p-10 grid lg:grid-cols-[1.3fr_1fr] gap-8 items-center">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-info/15 border border-info/40 font-mono text-[10px] font-bold uppercase tracking-wider text-info">
                <Rocket className="w-3.5 h-3.5" /> For organizers
              </span>
              <h2 className="font-comic text-4xl sm:text-5xl text-white uppercase tracking-wide leading-none drop-shadow-[3px_3px_0_#000]">
                Organizing an event? <span className="text-primary">Run it on FlashPass</span>
              </h2>
              <p className="text-sm text-text-muted max-w-xl">
                Ticketing, cash counters, fraud-proof gate scanning and a live revenue dashboard — the same system powering the events above.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  to="/organizers"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-primary text-black font-comic text-xl tracking-wide border-2 border-black shadow-[4px_4px_0_#000] hover:-translate-y-0.5 transition-all"
                >
                  See how it works <ArrowRight className="w-5 h-5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setLeadType('ORGANIZER')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-white/5 text-white font-comic text-xl tracking-wide border-2 border-white/20 shadow-[4px_4px_0_#000] hover:border-info hover:text-info hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  Request a demo
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: Ticket, label: 'UPI ticketing', c: '#FFD60A' },
                { icon: QrCode, label: '<500ms gate scan', c: '#22D3EE' },
                { icon: ShieldCheck, label: 'Zero screenshot fraud', c: '#FF2E88' },
                { icon: Radio, label: 'Live dashboard', c: '#16A34A' }
              ].map(({ icon: Icon, label, c }) => (
                <div key={label} className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 hover:-translate-y-0.5 transition-transform">
                  <Icon className="w-6 h-6 mb-2" style={{ color: c }} />
                  <div className="font-comic text-lg text-white tracking-wide leading-tight uppercase">{label}</div>
                </div>
              ))}
            </div>
          </PremiumPanel>
        </div>
      </section>

      <SiteFooter />

      {/* Floating Partnership & Stall Booking Dock (Eye-Catching Cyber-Card with Dynamic Success Feedback) */}
      {inquirySuccess ? (
        /* State 1: When Inquiry is Successfully Submitted -> Transform into Glowing Success Confirmation */
        !floatingPartnerDismissed ? (
          <aside
            aria-label="Inquiry Submitted Confirmation"
            className="hidden min-[1440px]:block fixed bottom-6 left-6 z-40 max-w-sm w-[calc(100%-2rem)] sm:w-auto animate-float-gentle pointer-events-none"
          >
            <div className="pointer-events-auto relative group">
              {/* Luminous Green Halo Aura */}
              <div className="absolute -inset-1 bg-gradient-to-r from-success via-info to-primary rounded-3xl blur-md opacity-85 group-hover:opacity-100 transition-opacity duration-500 animate-glow-pulse" />

              <div className="relative bg-[#081510]/95 backdrop-blur-2xl border-2 border-success rounded-3xl p-4 sm:p-5 shadow-[0_15px_35px_rgba(0,0,0,0.8),4px_4px_0_#000] space-y-2.5 overflow-hidden">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-success text-black flex items-center justify-center font-bold border-2 border-black shadow-[2px_2px_0_#000] shrink-0">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-success/20 text-success border border-success/40 inline-block uppercase tracking-wider">
                        ✓ INQUIRY SENT
                      </span>
                      <h4 className="font-comic text-base sm:text-lg text-white uppercase tracking-wide leading-tight mt-0.5">
                        SUCCESSFULLY TRANSMITTED!
                      </h4>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setFloatingPartnerDismissed(true)}
                    className="p-1 rounded-xl bg-surface-2 hover:bg-danger hover:text-white border border-border text-text-muted transition-all shadow-[1px_1px_0_#000] cursor-pointer"
                    title="Dismiss"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-2.5 rounded-xl bg-surface-2/80 border border-border text-xs font-mono space-y-1">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Ref ID:</span>
                    <strong className="text-primary font-bold">{inquirySuccess.inquiryId}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Brand:</span>
                    <span className="text-white truncate max-w-[170px]">{inquirySuccess.brandName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Target Event:</span>
                    <span className="text-info truncate max-w-[170px]">{inquirySuccess.eventName}</span>
                  </div>
                </div>

                <p className="text-[10px] font-mono text-text-muted flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-success animate-ping"></span>
                  <span>Event team will connect with you via WhatsApp soon!</span>
                </p>

                <div className="pt-1 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setInquiryModalOpen(true)}
                    className="flex-1 py-1.5 px-3 rounded-xl bg-surface-2 hover:bg-white text-text-muted hover:text-black font-mono text-xs font-bold border border-border transition-all shadow-[2px_2px_0_#000] cursor-pointer"
                  >
                    View Receipt
                  </button>
                  <button
                    type="button"
                    onClick={() => setFloatingPartnerDismissed(true)}
                    className="py-1.5 px-3 rounded-xl bg-success text-black font-mono text-xs font-bold border border-black shadow-[2px_2px_0_#000] hover:bg-success/90 transition-all cursor-pointer"
                  >
                    Got It ✓
                  </button>
                </div>
              </div>
            </div>
          </aside>
        ) : (
          /* Collapsed Floating Success Pill */
          <button
            type="button"
            onClick={() => setFloatingPartnerDismissed(false)}
            className="hidden min-[1440px]:block fixed bottom-6 left-6 z-40 p-2 sm:px-3.5 sm:py-2 bg-[#081510]/95 hover:bg-surface-2 border-2 border-success text-success rounded-2xl shadow-[0_10px_25px_rgba(0,245,160,0.35),3px_3px_0_#000] flex items-center gap-2 font-mono text-xs font-bold transition-all hover:scale-105 animate-float-gentle group cursor-pointer"
            title="View Submitted Inquiry Status"
          >
            <span className="w-2 h-2 rounded-full bg-success animate-ping"></span>
            <CheckCircle2 className="w-4 h-4 text-success" />
            <span className="font-comic text-xs uppercase tracking-wider text-white group-hover:text-success">
              INQUIRY SENT ({inquirySuccess.inquiryId})
            </span>
          </button>
        )
      ) : (
        /* State 2: Normal Floating Callout before user submits an inquiry */
        !inquiryModalOpen && (
          !floatingPartnerDismissed ? (
            <aside
              aria-label="Sponsorship & Stalls Callout"
              className="hidden min-[1440px]:block fixed bottom-6 left-6 z-40 max-w-sm w-[calc(100%-2rem)] sm:w-auto animate-float-gentle pointer-events-none"
            >
              <div className="pointer-events-auto relative group">
                {/* Ambient Multi-Color Neon Halo Aura */}
                <div className="absolute -inset-1 bg-gradient-to-r from-yellow-400 via-accent to-info rounded-3xl blur-md opacity-75 group-hover:opacity-100 transition-opacity duration-500 animate-glow-pulse" />

                {/* Cyberpunk Floating Card Body */}
                <div className="relative bg-[#0E0E1C]/95 backdrop-blur-2xl border-2 border-yellow-400 rounded-3xl p-4 sm:p-5 shadow-[0_15px_35px_rgba(0,0,0,0.8),4px_4px_0_#000] space-y-3 overflow-hidden">
                  {/* Header inside Capsule */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-2xl bg-yellow-400 text-black flex items-center justify-center font-bold border-2 border-black shadow-[2px_2px_0_#000] shrink-0">
                        <HeartHandshake className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-yellow-400/20 text-yellow-400 border border-yellow-400/50 inline-block uppercase tracking-wider">
                          ★ PARTNER WITH US ★
                        </span>
                        <h4 className="font-comic text-base sm:text-lg text-white uppercase tracking-wide leading-tight mt-0.5">
                          WANT TO SPONSOR OR PUT A STALL?
                        </h4>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setFloatingPartnerDismissed(true)}
                      className="p-1 rounded-xl bg-surface-2 hover:bg-danger hover:text-white border border-border text-text-muted transition-all shadow-[1px_1px_0_#000] cursor-pointer"
                      title="Minimize"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-[11px] font-mono text-text-muted leading-relaxed">
                    Connect directly with event organizers to promote your brand or sell creator merchandise to thousands of fans.
                  </p>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenInquiry('SPONSOR')}
                      className="w-full py-2 px-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black font-mono text-[11px] font-bold border-2 border-black shadow-[2px_2px_0_#000] hover:shadow-[3px_3px_0_#000] transition-all flex items-center justify-center gap-1.5 active:translate-y-0.5 cursor-pointer"
                    >
                      <Building2 className="w-3.5 h-3.5 text-black" />
                      <span>SPONSOR EVENT</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenInquiry('STALL')}
                      className="w-full py-2 px-2.5 rounded-xl bg-accent hover:bg-pink-600 text-white font-mono text-[11px] font-bold border-2 border-black shadow-[2px_2px_0_#000] hover:shadow-[3px_3px_0_#000] transition-all flex items-center justify-center gap-1.5 active:translate-y-0.5 cursor-pointer"
                    >
                      <Store className="w-3.5 h-3.5 text-white" />
                      <span>BOOK A STALL</span>
                    </button>
                  </div>
                </div>
              </div>
            </aside>
          ) : (
            /* Collapsed Side Tab docked to the left screen edge (never covers page content) */
            <div className="hidden min-[1440px]:block fixed left-0 top-1/2 -translate-y-1/2 z-40">
              <div className="partner-tab-nudge relative">
                <span className="absolute -top-2.5 -right-3 z-10 bg-accent text-white font-mono text-[9px] font-bold px-1.5 py-0.5 rounded-full border-2 border-black shadow-[1px_1px_0_#000] animate-bounce">
                  HOT
                </span>
                <button
                  type="button"
                  onClick={() => setFloatingPartnerDismissed(false)}
                  className="relative overflow-hidden px-2.5 py-5 [writing-mode:vertical-rl] rotate-180 bg-primary hover:bg-primary-dark text-black border-2 border-r-0 border-black rounded-l-xl animate-neon-glow flex items-center gap-2.5 transition-all hover:px-3.5 group cursor-pointer"
                  title="Open Sponsorship & Stall Options"
                >
                  <span className="partner-tab-shine absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-white/70 to-transparent pointer-events-none" />
                  <HeartHandshake className="relative w-5 h-5 rotate-90 group-hover:scale-125 transition-transform" />
                  <span className="relative font-comic text-lg uppercase tracking-wider leading-none drop-shadow-[1px_1px_0_rgba(255,255,255,0.6)]">
                    SPONSOR / STALL
                  </span>
                </button>
              </div>
            </div>
          )
        )
      )}

      {leadType && (
        <LeadModal
          type={leadType}
          events={allEvents}
          defaultEventId={eventData?.eventId}
          onClose={() => setLeadType(null)}
        />
      )}

      {/* SPONSOR & STALL INQUIRY MODAL */}
      {inquiryModalOpen && (
        <InquiryModal
          type={inquiryType}
          setType={setInquiryType}
          events={allEvents}
          selectedEventId={inquirySelectedEventId}
          setSelectedEventId={setInquirySelectedEventId}
          form={inquiryForm}
          setForm={setInquiryForm}
          submitting={inquirySubmitting}
          success={inquirySuccess}
          error={inquiryError}
          onSubmit={handleSubmitInquiry}
          onClose={() => setInquiryModalOpen(false)}
          onReset={() => {
            setInquirySuccess(null);
            setInquiryForm({
              brandName: '',
              contactPerson: '',
              phone: '',
              email: '',
              category: '',
              stallType: 'STANDARD_BOOTH',
              sponsorshipTier: 'ASSOCIATE_SPONSOR',
              budget: '',
              priceNote: '',
              message: ''
            });
          }}
        />
      )}
    </div>
  );
}
