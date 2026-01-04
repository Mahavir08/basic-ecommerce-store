/**
 * Reusable glassmorphism card component.
 */

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export function GlassCard({ children, className = '', hover = true }: GlassCardProps) {
  return (
    <div className={`${hover ? 'glass-card' : 'glass'} p-6 ${className}`}>
      {children}
    </div>
  );
}
