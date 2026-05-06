import type { ReactNode } from "react";

type SectionCardProps = {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function SectionCard({ title, action, children, className = "" }: SectionCardProps) {
  return (
    <section className={`rounded-2xl border border-slate-700/70 bg-[#172235] p-4 shadow-sm ${className}`}>
      {(title || action) && (
        <div className="mb-3 flex min-h-8 items-center justify-between gap-3">
          {title && <h2 className="text-base font-bold text-slate-50">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
