import { Suspense, type ReactNode } from "react";

export function CalculatorSuspense({
  children,
  label = "Loading calculator…",
}: {
  children: ReactNode;
  label?: string;
}) {
  return (
    <Suspense
      fallback={
        <p className="font-mono text-[10px] text-[#888]">{label}</p>
      }
    >
      {children}
    </Suspense>
  );
}
