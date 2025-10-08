import { RegisterForm } from '@/components/auth/register-form';
import { AuthLayout } from '@/components/auth/auth-layout';

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Join Our Community"
      subtitle="Create your account and start building bridges across differences"
      showSignIn
    >
      <RegisterForm />
    </AuthLayout>
  );
}
