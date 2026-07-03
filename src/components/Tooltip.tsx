import { HelpCircle } from "lucide-react";

type TooltipProps = {
  text: string;
};

export function Tooltip({ text }: TooltipProps) {
  return (
    <span className="group relative inline-flex">
      <HelpCircle className="h-4 w-4 text-steel dark:text-slate-300" aria-hidden="true" />
      <span className="pointer-events-none absolute left-1/2 top-6 z-30 hidden w-64 -translate-x-1/2 rounded-md border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700 shadow-xl group-hover:block dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
        {text}
      </span>
    </span>
  );
}
