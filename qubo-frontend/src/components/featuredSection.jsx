/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ArrowRight, Heart, MapPin, BadgeCheck } from "lucide-react";

const listings = [
  {
    id: 1,
    title: "iPhone 15 Pro 256GB",
    price: "₹62,000",
    location: "Mala, Thrissur",
    condition: "Used",
    category: "Mobiles",
    image:
      "https://images.unsplash.com/photo-1696446701796-da61225697cc?w=700",
  },
  {
    id: 2,
    title: "Modern Living Room Sofa",
    price: "₹28,500",
    location: "Kochi, Kerala",
    condition: "Like New",
    category: "Furniture",
    image:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700",
  },
  {
    id: 3,
    title: "Premium Sports Bike",
    price: "₹1,25,000",
    location: "Thrissur, Kerala",
    condition: "Used",
    category: "Bikes",
    image:
      "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=700",
  },
  {
    id: 4,
    title: "MacBook Pro M3",
    price: "₹1,45,000",
    location: "Calicut, Kerala",
    condition: "Like New",
    category: "Laptops",
    image:
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=700",
  },
];

export default function FeaturedListings() {
  return (
    <section className="bg-white px-5 py-16 md:px-8 md:py-20">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#FF7048]">
              HANDPICKED FOR YOU
            </p>

            <h2 className="font-[var(--font-anybody)] text-3xl font-bold text-[#202A27] md:text-4xl">
              Featured listings
            </h2>

            <p className="mt-3 text-sm text-[#69736D] md:text-base">
              Discover interesting finds and great deals near you.
            </p>
          </div>

          <Link
            href="/explore"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#202A27] transition hover:text-[#FF7048]"
          >
            Explore all <ArrowRight size={18} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((item) => (
            <Link
              href={`/listing/${item.id}`}
              key={item.id}
              className="group overflow-hidden rounded-xl border border-[#E3DED3] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="relative h-56 overflow-hidden bg-[#ECE7DD]">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />

                <span className="absolute left-3 top-3 rounded-md bg-white px-3 py-1.5 text-xs font-bold text-[#202A27]">
                  {item.condition}
                </span>

                <button
                  type="button"
                  aria-label="Add to wishlist"
                  onClick={(event) => event.preventDefault()}
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#202A27] transition hover:text-[#FF7048]"
                >
                  <Heart size={18} />
                </button>
              </div>

              <div className="p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#69736D]">
                    {item.category}
                  </span>

                  <BadgeCheck size={16} className="text-[#A9C5B2]" />
                </div>

                <h3 className="truncate text-base font-bold text-[#202A27]">
                  {item.title}
                </h3>

                <p className="mt-2 font-[var(--font-anybody)] text-xl font-bold text-[#202A27]">
                  {item.price}
                </p>

                <div className="mt-4 flex items-center gap-1.5 border-t border-[#E3DED3] pt-3 text-xs text-[#69736D]">
                  <MapPin size={14} />
                  {item.location}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}