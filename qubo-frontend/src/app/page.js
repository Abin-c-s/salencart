import Navbar from '@/components/Navbar';
import HeroSection from '@/components/heroSection';
import Marquee from '@/components/marquee';
import CategorySection from '@/components/categorySection';
import LatestListings from '@/components/latestListings';
import SellPromotion from '@/components/sellPromotion';
import Footer from '@/components/Footer';

export const dynamic = 'force-dynamic';

async function getInitialHomeData() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000';
  const serverBase = apiUrl.replace('localhost', '127.0.0.1');

  try {
    const [catRes, listRes] = await Promise.all([
      fetch(`${serverBase}/api/categories`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(4000),
      }),
      fetch(`${serverBase}/api/listings?limit=24&page=1&sort=newest`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(4000),
      }),
    ]);

    const catJson = catRes.ok ? await catRes.json() : null;
    const listJson = listRes.ok ? await listRes.json() : null;

    return {
      initialCategories: catJson?.success ? catJson.categories || [] : [],
      initialListings: listJson?.success ? listJson.listings || [] : [],
    };
  } catch {
    return {
      initialCategories: [],
      initialListings: [],
    };
  }
}

export default async function HomePage() {
  const { initialCategories, initialListings } = await getInitialHomeData();

  return (
    <main className='homepage-layout'>
      <Navbar initialCategories={initialCategories} />
      <HeroSection />
      <Marquee />
      <CategorySection initialCategories={initialCategories} />
      <LatestListings initialListings={initialListings} />
      <SellPromotion />
      <Footer />
    </main>
  );
}
