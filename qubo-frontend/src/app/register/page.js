'use client';

import AuthBanner from '@/components/AuthBanner';
import RegisterForm from '@/components/RegisterForm';

export default function RegisterPage() {
  return (
    <main className='auth-page'>
      <div className='auth-container'>
        <AuthBanner />
        <RegisterForm />
      </div>
    </main>
  );
}
