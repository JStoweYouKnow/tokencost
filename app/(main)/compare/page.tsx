import { CalculatorSuspense } from "@/components/CalculatorSuspense";
import { CompareCalculator } from "@/components/CompareCalculator";

export default function ComparePage() {
  return (
    <CalculatorSuspense label="Loading comparison…">
      <CompareCalculator />
    </CalculatorSuspense>
  );
}
