import { OnboardingWizard } from '@/components/onboarding/onboarding-wizard';
// import { AuthLayout } from '@/components/auth/auth-layout';

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <OnboardingWizard />
    </div>
  );
}
