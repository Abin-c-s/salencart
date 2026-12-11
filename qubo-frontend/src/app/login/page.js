
import { Suspense } from 'react';

import AuthBanner from '@/components/AuthBanner';
import LoginForm from '@/components/LoginForm';

export default function LoginPage() {
  return (
    <main className='auth-page'>
      <div className='auth-container'>
        <AuthBanner />

        <Suspense fallback={<div>Loading...</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
