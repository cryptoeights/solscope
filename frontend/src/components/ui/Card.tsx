'use client';

interface CardProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
  variant?: 'default' | 'highlight' | 'interactive';
}

export function Card({ children, title, className = '', variant = 'default' }: CardProps) {
  const variants = {
    default: 'bg-bg-secondary border-border',
    highlight: 'bg-bg-secondary border-accent-blue/30',
    interactive: 'bg-bg-secondary border-border hover:border-accent-blue/50 transition-colors cursor-pointer',
  };

  return (
    <div className={`rounded-lg border p-5 ${variants[variant]} ${className}`}>
      {title && (
        <h3 className="text-sm font-medium text-text-secondary uppercase tracking-wider mb-4">{title}</h3>
      )}
      {children}
    </div>
  );
}
