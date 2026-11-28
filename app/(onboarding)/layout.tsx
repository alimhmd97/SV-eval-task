import { PhoneFrame } from '@/components/shell/phone-frame'

/** Full-screen flow: no tab bar. */
export default function OnboardingLayout({
  children
}: React.PropsWithChildren) {
  return <PhoneFrame>{children}</PhoneFrame>
}
