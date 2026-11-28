import { OnboardingAside } from '@/components/shell/onboarding-aside'
import { PhoneFrame } from '@/components/shell/phone-frame'

/**
 * Full-screen flow: no tab bar. Phone column on mobile, centered card on
 * tablets, split screen (brand panel + form) on desktop.
 */
export default function OnboardingLayout({
  children
}: React.PropsWithChildren) {
  return (
    <div className="lg:flex lg:h-dvh">
      <OnboardingAside />
      <PhoneFrame className="lg:my-0 lg:h-dvh lg:max-w-none lg:flex-1 lg:rounded-none lg:border-0 lg:shadow-none">
        {children}
      </PhoneFrame>
    </div>
  )
}
