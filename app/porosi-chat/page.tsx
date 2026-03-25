import PremiumRoletnaChatUI from "@/components/premium-roletna-chat-ui";
import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "AI Porosi · Chat UI",
  description: `Pamje demo e chat-it premium për porosi roletnash — ${site.name}.`,
};

export default function PorosiChatPage() {
  return <PremiumRoletnaChatUI />;
}
