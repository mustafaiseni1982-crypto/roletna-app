import { SiteHeader } from "@/components/site-header";
import { Hero } from "@/components/hero";
import { SiteFooter } from "@/components/site-footer";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { HomeOrderChatWidget } from "@/components/home-order-chat-widget";
import dynamic from "next/dynamic";

const ProductShowcase = dynamic(
  () => import("@/components/product-showcase").then((m) => m.ProductShowcase),
);
const RollerShutterCalculator = dynamic(
  () =>
    import("@/components/roller-shutter-calculator").then(
      (m) => m.RollerShutterCalculator,
    ),
);
const ContactSection = dynamic(
  () => import("@/components/contact-section").then((m) => m.ContactSection),
);
const GallerySection = dynamic(
  () => import("@/components/gallery-section").then((m) => m.GallerySection),
);

export default function HomePage() {
  return (
    <>
      <div className="fixed inset-0 -z-10 bg-mesh-dark" aria-hidden />
      <div
        className="pointer-events-none fixed -left-24 top-0 -z-10 h-80 w-80 rounded-full bg-cyan-300/15 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none fixed -bottom-28 -right-20 -z-10 h-96 w-96 rounded-full bg-blue-300/15 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none fixed left-1/2 top-1/3 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-cyan-100/8 blur-3xl"
        aria-hidden
      />
      <SiteHeader />
      <main>
        <Hero />
        <ProductShowcase />
        <RollerShutterCalculator />
        <ContactSection />
        <GallerySection />
      </main>
      <SiteFooter />
      <WhatsAppFloat />
      <HomeOrderChatWidget />
    </>
  );
}
