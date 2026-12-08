import type { Metadata } from "next";
import ResultsRoute from "@/components/ocean/ResultsRoute";

export const metadata: Metadata = {
  title: "Hasil OCEAN - Personality Test",
  robots: { index: false, follow: true },
};

export default function ResultsPage() {
  return <ResultsRoute />;
}
