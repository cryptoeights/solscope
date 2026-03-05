'use client';

import Link from 'next/link';
import { Zap } from 'lucide-react';
import ShinyText from '@/components/reactbits/text/ShinyText';

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg-primary/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-accent-blue" />
          <ShinyText
            text="SolScope"
            speed={4}
            className="font-bold text-lg"
            color="#f0f0f0"
            shineColor="#4a9eff"
          />
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link href="/explore" className="text-sm text-text-secondary hover:text-text-primary transition-colors">
            Explorer
          </Link>
          <Link href="/dashboard" className="text-sm text-text-secondary hover:text-text-primary transition-colors">
            Dashboard
          </Link>
          <Link href="/alerts" className="text-sm text-text-secondary hover:text-text-primary transition-colors">
            Alerts
          </Link>
        </nav>

        <button className="px-4 py-1.5 text-sm rounded-lg border border-border text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition-colors">
          Connect Wallet
        </button>
      </div>
    </header>
  );
}
