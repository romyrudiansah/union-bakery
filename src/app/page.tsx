import { GroupOrderSection } from "@/components/home/group-order-section"
import { HeroSection } from "@/components/home/hero-section"
import { QualitySection } from "@/components/home/quality-section"
import { SignatureSection } from "@/components/home/signature-section"

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <SignatureSection />
      <QualitySection />
      <GroupOrderSection />
    </>
  )
}
