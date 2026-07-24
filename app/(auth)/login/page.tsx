import { LoginForm } from '@/components/auth/LoginForm';

export const metadata = { title: 'Sign in' };

export default function LoginPage({
  searchParams,
}: {
  searchParams: { reset?: string };
}) {
  return <LoginForm justReset={searchParams.reset === '1'} />;
}
