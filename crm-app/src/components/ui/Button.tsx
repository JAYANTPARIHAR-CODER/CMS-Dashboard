export function ButtonPrimary({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      className="bg-accent text-primary-dark rounded-md px-4 py-2 text-sm font-medium hover:bg-a7e4d1 transition-colors"
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function ButtonSecondary({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      className="bg-white border border-border rounded-md px-4 py-2 text-sm font-medium text-primary-dark hover:border-primary transition-all"
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className="card rounded-2xl {className}">
      {children}
    </div>
  );
}

export function StatValue({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className="stat-value font-medium {className}">
      {children}
    </span>
  );
}

export function StatLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className="stat-label uppercase tracking-wider text-muted-foreground {className}">
      {children}
    </span>
  );
}