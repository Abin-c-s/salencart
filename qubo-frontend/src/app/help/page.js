
import Link from 'next/link';
import {
  ShieldCheck,
  ShoppingBag,
  Tag,
  CreditCard,
  AlertTriangle,
  MessageCircle,
  ArrowLeft,
  ChevronRight,
} from 'lucide-react';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const safetySections = [
  {
    icon: ShoppingBag,
    title: 'Buying Safely',
    description: 'Follow these tips when purchasing products on QUBO.',
    tips: [
      'Meet the seller in a safe public place.',
      'Inspect the product carefully before paying.',
      'Ask questions about product condition and ownership.',
      'Avoid paying the full amount before verifying the product.',
    ],
  },
  {
    icon: Tag,
    title: 'Selling Safely',
    description: 'Keep your transactions safe when selling products.',
    tips: [
      'Provide accurate product descriptions and photos.',
      'Meet buyers in safe public locations.',
      'Confirm payment before handing over the product.',
      'Never share OTPs or banking passwords.',
    ],
  },
  {
    icon: CreditCard,
    title: 'Payment Safety',
    description: 'Protect your money during online and offline transactions.',
    tips: [
      'Never share your UPI PIN or OTP with anyone.',
      'Check your bank account before confirming payment.',
      'Do not trust payment screenshots alone.',
      'Avoid suspicious payment links.',
    ],
  },
  {
    icon: AlertTriangle,
    title: 'Avoid Online Scams',
    description: 'Be careful when communicating with unknown buyers and sellers.',
    tips: [
      'Be cautious of deals that seem too good to be true.',
      'Do not click unknown links sent by strangers.',
      'Never share personal banking information.',
      'Report suspicious users and advertisements.',
    ],
  },
];

export default function HelpPage() {
  return (
    <main className="help-page">
      <Navbar />

      <div className="help-container">

        <Link href="/dashboard" className="help-back">
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <header className="help-heading">
          <div className="help-heading-icon">
            <ShieldCheck size={34} />
          </div>

          <p>QUBO HELP CENTER</p>
          <h1>Help & Safety</h1>
          <span>
            Simple tips to help you buy and sell safely on QUBO.
          </span>
        </header>

        <section className="help-safety-grid">
          {safetySections.map((section) => {
            const Icon = section.icon;

            return (
              <article className="help-safety-card" key={section.title}>
                <div className="help-card-icon">
                  <Icon size={25} />
                </div>

                <h2>{section.title}</h2>
                <p>{section.description}</p>

                <ul>
                  {section.tips.map((tip) => (
                    <li key={tip}>
                      <ShieldCheck size={16} />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </section>

        <section className="help-contact-card">
          <div>
            <h2>Need More Help?</h2>
            <p>
              Have a question or facing a problem? Get in touch with our
              support team.
            </p>
          </div>

          <Link href="/contact" className="help-contact-btn">
            <MessageCircle size={18} />
            Contact Support
            <ChevronRight size={17} />
          </Link>
        </section>

      </div>

      <Footer />
    </main>
  );
}
