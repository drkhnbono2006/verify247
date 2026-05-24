import { Hero } from '../components/landing/Hero'
import { DetectionGrid } from '../components/landing/DetectionGrid'
import { HowItWorks } from '../components/landing/HowItWorks'
import { IntegrationCode } from '../components/landing/IntegrationCode'
import { Pricing } from '../components/landing/Pricing'

export default function Landing() {
  return (
    <>
      <Hero />
      <DetectionGrid />
      <HowItWorks />
      <IntegrationCode />
      <Pricing />
    </>
  )
}
