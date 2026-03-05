'use client';

import { Zap } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-border bg-bg-primary">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-text-secondary text-sm">
            <Zap className="w-4 h-4 text-accent-blue" />
            <span>SolScope</span>
            <span className="mx-2">|</span>
            <span>On-Chain Intelligence for Solana</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-text-secondary">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-text-primary transition-colors">
              GitHub
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:text-text-primary transition-colors">
              Twitter
            </a>
            <span>2024 SolScope. All rights reserved.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
