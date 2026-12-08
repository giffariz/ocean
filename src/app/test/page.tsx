import type { Metadata } from "next";
import QuizRoute from "@/components/ocean/QuizRoute";

export const metadata: Metadata = {
  title: "Tes OCEAN - Personality Test",
  robots: { index: false, follow: true },
};

export default function TestPage() {
  return <QuizRoute />;
}
