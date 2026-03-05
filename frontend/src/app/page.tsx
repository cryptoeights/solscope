'use client';

import { BarChart3, Brain, MessageSquare } from 'lucide-react';
import { AddressInput } from '@/components/explore/AddressInput';
import Aurora from '@/components/reactbits/backgrounds/Aurora';
import ShinyText from '@/components/reactbits/text/ShinyText';
import SpotlightCard from '@/components/reactbits/components/SpotlightCard';
import StarBorder from '@/components/reactbits/animations/StarBorder';
import DecryptedText from '@/components/reactbits/text/DecryptedText';

const features = [
  {
    icon: BarChart3,
    title: 'Visual Analytics',
    description:
      'Interactive bubble maps and flow diagrams that reveal holder distribution, wallet clusters, and transaction patterns at a glance.',
  },
  {
    icon: Brain,
    title: 'AI Explanations',
    description:
      'Natural language insights powered by AI. Understand complex on-chain activity without writing a single SQL query.',
  },
  {
    icon: MessageSquare,
    title: 'Interactive Q&A',
    description:
      'Ask follow-up questions about any analysis. Get deeper insights through conversational exploration of on-chain data.',
  },
];

export default function Home() {
  return (
    <div className="min-h-[calc(100vh-3.5rem)]">
      {/* Hero Section with Aurora Background */}
      <section className="relative flex flex-col items-center justify-center px-4 py-24 md:py-32 overflow-hidden">
        {/* Aurora Background */}
        <div className="absolute inset-0 z-0 opacity-40">
          <Aurora
            colorStops={['#4a9eff', '#a855f7', '#4a9eff']}
            amplitude={1.2}
            speed={0.5}
          />
        </div>

        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-4">
            <ShinyText
              text="On-Chain Intelligence Platform"
              speed={3}
              className="text-sm font-mono uppercase tracking-widest"
              color="#8a8a9a"
              shineColor="#4a9eff"
            />
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-center max-w-3xl leading-tight mb-4">
            <DecryptedText
              text="On-Chain Intelligence"
              speed={40}
              animateOn="view"
              sequential={true}
              revealDirection="start"
              className="text-text-primary"
            />{' '}
            <br />
            <span className="text-accent-blue">
              for Solana
            </span>
          </h1>

          <p className="text-lg md:text-xl text-text-secondary text-center max-w-xl mb-10">
            Paste any address. Get instant insights. No SQL required.
          </p>

          <AddressInput size="large" />

          <div className="mt-6">
            <StarBorder
              as="a"
              color="#4a9eff"
              speed="8s"
              className="cursor-pointer"
            >
              <span className="text-sm">Powered by Helius & Claude AI</span>
            </StarBorder>
          </div>
        </div>
      </section>

      {/* Features Section with SpotlightCards */}
      <section className="max-w-5xl mx-auto px-4 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <SpotlightCard
                key={feature.title}
                className="!bg-bg-secondary !border-border !rounded-lg !p-6"
                spotlightColor="rgba(74, 158, 255, 0.15)"
              >
                <div className="w-10 h-10 rounded-lg bg-accent-blue/10 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-accent-blue" />
                </div>
                <h3 className="text-base font-semibold text-text-primary mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {feature.description}
                </p>
              </SpotlightCard>
            );
          })}
        </div>
      </section>
    </div>
  );
}
