
import { ReactNode } from "react";

interface Props {
  title: string;
  value: number;
  percentage?: string;
  color: string;
  icon?: ReactNode;
}

export default function StatCard({
  title,
  value,
  percentage,
  color,
  icon,
}: Props) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-br from-[#151D31] to-[#0F1728] p-6 shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/30 hover:shadow-xl hover:shadow-violet-950/20">

      {/* Decorative glow */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-500/[0.07] blur-3xl transition-all duration-300 group-hover:bg-violet-500/[0.14]" />

      <div className="relative flex items-center justify-between">
        <p className="text-sm font-medium text-slate-400">
          {title}
        </p>

        {icon && (
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.05] p-3 transition-all duration-300 group-hover:border-violet-400/20 group-hover:bg-violet-500/10">
            {icon}
          </div>
        )}
      </div>

      <div className="relative mt-7 flex items-end justify-between">
        <div>
          <h2 className={`text-4xl font-bold tracking-tight ${color}`}>
            {value.toLocaleString()}
          </h2>

          {percentage && (
            <p className="mt-2 text-xs font-medium text-slate-500">
              <span className="text-slate-300">{percentage}</span> of total
            </p>
          )}

          {!percentage && (
            <p className="mt-2 text-xs font-medium text-slate-500">
              Across your workspace
            </p>
          )}
        </div>

        <div className="h-1 w-12 overflow-hidden rounded-full bg-white/[0.06]">
          <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-violet-500 to-blue-400 opacity-70 transition-all duration-300 group-hover:w-full" />
        </div>
      </div>
    </div>
  );
}
