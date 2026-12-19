'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight, ArrowUpRight, Menu, X, Flame } from 'lucide-react';

interface HeroScrollSectionProps {
  onContactClick?: () => void;
  onExploreClick?: () => void;
}

const NAV_LINKS = ['Home', 'Studio', 'About', 'Careers', 'Blog', 'Contact'];
const PARTNERS = ['↗ Zoflex', '↗ Design', '↗ Development'];

export default function HeroScrollSection({ onContactClick, onExploreClick }: HeroScrollSectionProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const [heroScrollProgress, setHeroScrollProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  /* ── Scroll listener ────────────────────────────────────── */
  useEffect(() => {
    const onScroll = () => {
      if (!heroRef.current) return;
      const rect = heroRef.current.getBoundingClientRect();
      if (rect.height <= 0) return;
      const progress = Math.min(1, Math.max(0, -rect.top / rect.height));
      setHeroScrollProgress(progress);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* ── Derived scroll values ──────────────────────────────── */
  const uiOpacity = heroScrollProgress > 0.75 ? Math.max(0, 1 - (heroScrollProgress - 0.75) * 4) : 1;
  const headingY  = heroScrollProgress * -80;
  const cardY     = heroScrollProgress * -40;
  const bottomY   = heroScrollProgress * -20;
  // Subtle zoom-in on background as you scroll
  const bgScale   = 1 + heroScrollProgress * 0.06;

  return (
    <section
      ref={heroRef}
      className="relative w-full h-screen min-h-[640px] overflow-hidden flex flex-col"
      style={{ fontFamily: "'Inter', 'Helvetica Neue', sans-serif" }}
    >
      {/* ── Viewport ──────────────────────────────────────── */}
      <div className="relative w-full h-full overflow-hidden flex flex-col">

        {/* ── Full-quality static background image ────────── */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/hero-bg.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none z-0 select-none"
          style={{
            transform: `scale(${bgScale})`,
            transformOrigin: 'center center',
            transition: 'transform 0.05s linear',
            willChange: 'transform',
          }}
          draggable={false}
          fetchPriority="high"
          decoding="sync"
        />

        {/* Overlay: strong on left for text legibility, fades on right to show image */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-black/20 z-[1] pointer-events-none" />
        {/* Top + bottom dark fades */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/70 z-[1] pointer-events-none" />

        {/* ── NAVBAR ─────────────────────────────────────── */}
        <header
          className="relative z-30 w-full flex items-center justify-between px-5 sm:px-8 lg:px-12 py-4 transition-opacity duration-300"
          style={{ opacity: uiOpacity }}
        >
          {/* Logo */}
          <a href="#" className="flex items-center gap-2 select-none group">
            <div className="w-7 h-7 rounded-md bg-[#e01a2e] flex items-center justify-center shadow-[0_0_12px_rgba(224,26,46,0.6)]">
              <Flame className="w-4 h-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">CP9</span>
          </a>

          {/* Desktop nav links */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-[13px] text-white/70">
            {NAV_LINKS.map((link, i) => (
              <a
                key={link}
                href={`#${link.toLowerCase()}`}
                className={`transition-colors duration-200 hover:text-white ${i === 0 ? 'text-white font-medium' : ''} ${i === 2 ? 'text-[#e01a2e] font-medium' : ''}`}
              >
                {link}
              </a>
            ))}
          </nav>

          {/* Book A Demo button */}
          <div className="flex items-center gap-3">
            <button
              onClick={onContactClick}
              className="hidden sm:flex items-center gap-2 bg-[#e01a2e] hover:bg-[#c5162a] text-white text-[13px] font-semibold px-4 py-2 rounded-full transition-all duration-200 shadow-[0_4px_20px_rgba(224,26,46,0.4)] cursor-pointer"
            >
              Book a Demo
            </button>

            {/* Mobile burger */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </header>

        {/* Mobile menu overlay */}
        {menuOpen && (
          <div className="absolute inset-0 z-40 bg-[#0d0d10]/98 flex flex-col items-center justify-center gap-6">
            {NAV_LINKS.map((link) => (
              <a
                key={link}
                href={`#${link.toLowerCase()}`}
                className="text-white text-2xl font-semibold hover:text-[#e01a2e] transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                {link}
              </a>
            ))}
            <button
              onClick={() => { setMenuOpen(false); onContactClick?.(); }}
              className="mt-4 bg-[#e01a2e] text-white font-semibold px-8 py-3 rounded-full text-base cursor-pointer"
            >
              Book a Demo
            </button>
          </div>
        )}

        {/* ── MAIN CONTENT ───────────────────────────────── */}
        <div
          className="relative z-20 flex-1 flex items-center w-full px-5 sm:px-8 lg:px-12 pb-6"
          style={{ opacity: uiOpacity }}
        >
          {/* LEFT: Badge + Headline */}
          <div className="flex flex-col items-start max-w-[640px] lg:max-w-[700px]">

            {/* Badge */}
            <div
              className="flex items-center gap-2 mb-5 sm:mb-7"
              style={{ transform: `translateY(${headingY * 0.3}px)` }}
            >
              <span className="text-[11px] sm:text-xs text-white/60 font-medium tracking-widest uppercase">
                ✦ Next-Gen Ecom Agency
              </span>
            </div>

            {/* Main headline — exactly like the reference */}
            <h1
              className="text-[11vw] sm:text-[9vw] md:text-[7.5vw] lg:text-[6.8vw] xl:text-[6.2vw] font-black text-white leading-[1.0] tracking-[-0.03em] will-change-transform"
              style={{ transform: `translateY(${headingY}px)` }}
            >
              <span className="block">Help Ecom</span>
              <span className="block">to Dominate</span>
              <span className="block">
                for{' '}
                <span className="relative inline-block">
                  <span className="relative z-10">Growing</span>
                </span>
                {' '}Brands.
              </span>
            </h1>

          </div>

          {/* RIGHT: Floating info card — exactly like the reference */}
          <div
            className="hidden lg:flex flex-col items-start absolute right-10 xl:right-16 top-1/2 -translate-y-1/4 will-change-transform"
            style={{ transform: `translateY(calc(-25% + ${cardY}px))` }}
          >
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl px-5 py-5 max-w-[200px] shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
              <p className="text-white/50 text-[11px] font-semibold tracking-widest uppercase mb-3">
                What we do
              </p>
              <p className="text-white text-sm font-semibold leading-snug">
                Branding<br />
                Mobile &amp; Web App Design<br />
                for Startups and Giants
              </p>
            </div>
          </div>
        </div>

        {/* ── BOTTOM ROW: Partners + CTAs ─────────────────── */}
        <div
          className="relative z-30 w-full flex items-center justify-between px-5 sm:px-8 lg:px-12 pb-6 will-change-transform"
          style={{ opacity: uiOpacity, transform: `translateY(${bottomY}px)` }}
        >
          {/* Partner tags */}
          <div className="flex items-center gap-5 sm:gap-8">
            {PARTNERS.map((p) => (
              <a
                key={p}
                href="#"
                className="text-[11px] sm:text-xs text-white/45 hover:text-white/80 font-medium tracking-wide transition-colors duration-200"
              >
                {p}
              </a>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="flex items-center gap-3">
            {/* Primary: New Projects → */}
            <button
              onClick={onExploreClick}
              className="flex items-center gap-1.5 bg-[#e01a2e] hover:bg-[#c5162a] text-white text-[12px] sm:text-[13px] font-bold px-4 sm:px-5 py-2.5 rounded-full transition-all duration-200 shadow-[0_4px_20px_rgba(224,26,46,0.45)] cursor-pointer group"
            >
              New Projects
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>

            {/* Secondary: Read Us → */}
            <button
              onClick={onContactClick}
              className="flex items-center gap-1.5 border border-white/20 hover:border-white/50 text-white/80 hover:text-white text-[12px] sm:text-[13px] font-semibold px-4 sm:px-5 py-2.5 rounded-full backdrop-blur-sm bg-white/5 transition-all duration-200 cursor-pointer group"
            >
              Read Us
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}
