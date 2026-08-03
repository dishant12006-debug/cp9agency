import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#08080a] text-white px-6 text-center">
      <h1 className="font-display text-6xl font-bold mb-4 tracking-wider text-white">404</h1>
      <h2 className="text-xl text-white/70 font-light mb-6">Page Not Found</h2>
      <p className="text-sm text-white/40 max-w-md mb-8 leading-relaxed">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="px-6 py-2.5 rounded-full border border-white/20 bg-white text-black hover:bg-zinc-200 text-xs font-semibold uppercase tracking-widest transition-all"
      >
        Return Home
      </Link>
    </div>
  );
}
