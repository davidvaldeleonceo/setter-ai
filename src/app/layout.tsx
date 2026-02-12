import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SetterAI - Automate Lead Follow-ups",
  description:
    "AI-powered WhatsApp automation for coaches. Qualify leads, schedule appointments, and grow your business.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
