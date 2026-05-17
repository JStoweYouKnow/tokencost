import { CalculatorSuspense } from "@/components/CalculatorSuspense";
import { LlmCalculator } from "@/components/LlmCalculator";

export default function LlmPage() {
  return (
    <CalculatorSuspense>
      <LlmCalculator />
    </CalculatorSuspense>
  );
}
