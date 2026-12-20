'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'motion/react';
import { ArrowRight, ArrowUpRight, Menu, X, Flame } from 'lucide-react';

interface HeroScrollSectionProps {
  ready?: boolean;
  onContactClick?: () => void;
  onExploreClick?: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Services', href: '#services' },
  { label: 'About', href: '#philosophy' },
  { label: 'Work', href: '#portfolio' },
  { label: 'Contact', href: '#contact' },
];

const PARTNERS = ['↗ Zoflex', '↗ Design', '↗ Development'];
const EASE_LUXURY = [0.16, 1, 0.3, 1] as const;

export default function HeroScrollSection({
  ready = true,
  onContactClick,
  onExploreClick,
}: HeroScrollSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  const bgScale = useTransform(smoothProgress, [0, 1], [1, 1.08]);
  const bgY = useTransform(smoothProgress, [0, 1], ['0%', '8%']);
  const headingY = useTransform(smoothProgress, [0, 1], [0, -72]);
  const cardY = useTransform(smoothProgress, [0, 1], [0, -44]);
  const bottomY = useTransform(smoothProgress, [0, 1], [0, -18]);
  const contentOpacity = useTransform(smoothProgress, [0, 0.65, 0.98], [1, 1, 0.15]);

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative w-full h-screen min-h-[660px] bg-black overflow-hidden flex flex-col"
      style={{ fontFamily: "'Inter', 'Helvetica Neue', sans-serif" }}
    >
      {/* ── Background Layer ──────────────────────────────── */}
      <motion.div
        initial={{ scale: 1.08, opacity: 0.35 }}
        animate={ready ? { scale: 1, opacity: 1 } : { scale: 1.08, opacity: 0.35 }}
        transition={{ duration: 1.35, ease: EASE_LUXURY }}
        className="absolute inset-0 z-0 pointer-events-none select-none will-change-transform"
      >
        <motion.img
          src="/hero-bg.png"
          alt=""
          aria-hidden="true"
          style={{ scale: bgScale, y: bgY }}
          className="w-full h-full object-cover object-center will-change-transform"
          draggable={false}
          fetchPriority="high"
          decoding="sync"
        />
      </motion.div>

      {/* Directional contrast overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-black/20 z-[1] pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-transparent z-[1] pointer-events-none" />
      {/* Seamless bottom melt into pure black for clean section transition */}
      <div className="absolute bottom-0 left-0 right-0 h-32 sm:h-40 bg-gradient-to-t from-black via-black/65 to-transparent z-[2] pointer-events-none" />

      {/* ── NAVBAR ────────────────────────────────────────── */}
      <motion.header
        initial={{ y: -18, opacity: 0 }}
        animate={ready ? { y: 0, opacity: 1 } : { y: -18, opacity: 0 }}
        transition={{ duration: 0.7, delay: 0.05, ease: EASE_LUXURY }}
        className="relative z-30 w-full flex items-center justify-between px-5 sm:px-8 lg:px-12 py-5"
      >
        {/* Logo */}
        <a href="#home" className="flex items-center gap-2.5 select-none group">
          <div className="w-7 h-7 rounded-md bg-[#e01a2e] flex items-center justify-center shadow-[0_0_16px_rgba(224,26,46,0.55)] transition-transform duration-300 group-hover:scale-105">
            <Flame className="w-4 h-4 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-white font-bold text-lg tracking-tight">CP9</span>
        </a>

        {/* Desktop nav links */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-[13px] text-white/70">
          {NAV_LINKS.map((link, i) => (
            <a
              key={link.label}
              href={link.href}
              className={`relative transition-colors duration-200 hover:text-white ${
                i === 0 ? 'text-white font-medium' : ''
              } ${i === 2 ? 'text-[#e01a2e] font-medium' : ''}`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Book A Demo button */}
        <div className="flex items-center gap-3">
          <motion.button
            onClick={onContactClick}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="hidden sm:flex items-center gap-2 bg-[#e01a2e] hover:bg-[#c5162a] text-white text-[13px] font-semibold px-4.5 py-2 rounded-full transition-colors duration-200 shadow-[0_4px_20px_rgba(224,26,46,0.4)] cursor-pointer"
          >
            Book a Demo
          </motion.button>

          {/* Mobile burger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            className="md:hidden text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </motion.header>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 z-40 bg-[#0d0d10]/95 backdrop-blur-xl flex flex-col items-center justify-center gap-6"
          >
            {NAV_LINKS.map((link, idx) => (
              <motion.a
                key={link.label}
                href={link.href}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.35, ease: EASE_LUXURY }}
                className="text-white text-2xl font-semibold hover:text-[#e01a2e] transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </motion.a>
            ))}
            <button
              onClick={() => {
                setMenuOpen(false);
                onContactClick?.();
              }}
              className="mt-4 bg-[#e01a2e] text-white font-semibold px-8 py-3 rounded-full text-base cursor-pointer"
            >
              Book a Demo
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── MAIN CONTENT ──────────────────────────────────── */}
      <motion.div
        style={{ opacity: contentOpacity }}
        className="relative z-20 flex-1 flex items-center w-full px-5 sm:px-8 lg:px-12 pb-6"
      >
        {/* LEFT: Badge + Staggered Masked Headline */}
        <div className="flex flex-col items-start max-w-[660px] lg:max-w-[740px]">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.65, delay: 0.14, ease: EASE_LUXURY }}
            className="flex items-center gap-2 mb-5 sm:mb-7"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#e01a2e] animate-pulse" />
            <span className="text-[11px] sm:text-xs text-white/65 font-medium tracking-widest uppercase">
              Next-Gen Ecom Agency
            </span>
          </motion.div>

          <motion.h1
            style={{ y: headingY }}
            className="text-[11vw] sm:text-[9vw] md:text-[7.5vw] lg:text-[6.6vw] xl:text-[6vw] font-black text-white leading-[1.0] tracking-[-0.03em] will-change-transform"
          >
            <span className="block overflow-hidden pb-1">
              <motion.span
                className="block"
                initial={{ y: '108%' }}
                animate={ready ? { y: '0%' } : { y: '108%' }}
                transition={{ duration: 0.85, delay: 0.18, ease: EASE_LUXURY }}
              >
                Help Ecom
              </motion.span>
            </span>

            <span className="block overflow-hidden pb-1">
              <motion.span
                className="block"
                initial={{ y: '108%' }}
                animate={ready ? { y: '0%' } : { y: '108%' }}
                transition={{ duration: 0.85, delay: 0.28, ease: EASE_LUXURY }}
              >
                to Dominate
              </motion.span>
            </span>

            <span className="block overflow-hidden pb-2">
              <motion.span
                className="block"
                initial={{ y: '108%' }}
                animate={ready ? { y: '0%' } : { y: '108%' }}
                transition={{ duration: 0.85, delay: 0.38, ease: EASE_LUXURY }}
              >
                for Growing Brands.
              </motion.span>
            </span>
          </motion.h1>
        </div>

        {/* RIGHT: Floating info card */}
        <motion.div
          style={{ y: cardY }}
          initial={{ opacity: 0, y: 28, scale: 0.96 }}
          animate={
            ready
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0, y: 28, scale: 0.96 }
          }
          transition={{ duration: 0.85, delay: 0.42, ease: EASE_LUXURY }}
          className="hidden lg:flex flex-col items-start absolute right-10 xl:right-16 top-1/2 -translate-y-1/4 will-change-transform"
        >
          <motion.div
            animate={ready ? { y: [0, -6, 0] } : {}}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            className="bg-black/35 backdrop-blur-xl border border-white/15 rounded-2xl px-5 py-5 max-w-[210px] shadow-[0_24px_60px_rgba(0,0,0,0.55)] relative overflow-hidden"
          >
            <div className="absolute top-0 left-5 right-5 h-[1.5px] bg-gradient-to-r from-transparent via-[#e01a2e]/70 to-transparent" />
            <p className="text-white/50 text-[11px] font-semibold tracking-widest uppercase mb-3">
              What we do
            </p>
            <p className="text-white text-sm font-semibold leading-snug">
              Branding
              <br />
              Mobile &amp; Web App Design
              <br />
              for Startups and Giants
            </p>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* ── BOTTOM ROW: Partners + CTAs ───────────────────── */}
      <motion.div
        style={{ y: bottomY, opacity: contentOpacity }}
        initial={{ opacity: 0, y: 18 }}
        animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
        transition={{ duration: 0.75, delay: 0.5, ease: EASE_LUXURY }}
        className="relative z-30 w-full flex items-center justify-between px-5 sm:px-8 lg:px-12 pb-8 will-change-transform"
      >
        {/* Partner tags */}
        <div className="flex items-center gap-5 sm:gap-8">
          {PARTNERS.map((p) => (
            <a
              key={p}
              href="#portfolio"
              className="text-[11px] sm:text-xs text-white/50 hover:text-white/90 font-medium tracking-wide transition-colors duration-200"
            >
              {p}
            </a>
          ))}
        </div>

        {/* CTA Buttons */}
        <div className="flex items-center gap-3">
          <motion.button
            onClick={onExploreClick}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-1.5 bg-[#e01a2e] hover:bg-[#c5162a] text-white text-[12px] sm:text-[13px] font-bold px-4 sm:px-5 py-2.5 rounded-full transition-colors duration-200 shadow-[0_4px_20px_rgba(224,26,46,0.45)] cursor-pointer group"
          >
            New Projects
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </motion.button>

          <motion.button
            onClick={onContactClick}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-1.5 border border-white/25 hover:border-white/55 text-white/85 hover:text-white text-[12px] sm:text-[13px] font-semibold px-4 sm:px-5 py-2.5 rounded-full backdrop-blur-sm bg-white/5 transition-colors duration-200 cursor-pointer group"
          >
            Read Us
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </motion.button>
        </div>
      </motion.div>
    </section>
  );
}
