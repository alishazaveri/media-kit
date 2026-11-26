import type { Metadata } from "next";
import { IS_FULLY_FREE } from "@/lib/features";

export const metadata: Metadata = {
  title: "Pricing — Kloot",
  description: IS_FULLY_FREE
    ? "Kloot is free for every creator. Every feature included, no credit card required."
    : "Simple, transparent pricing for creators. Choose a plan and start attracting brand deals with your Kloot media kit.",
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
