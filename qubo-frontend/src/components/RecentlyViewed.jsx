
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ListingCard from "@/components/ListingCard";

export default function RecentlyViewed() {
  const [listings, setListings] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem("recentlyViewed");

    if (saved) {
      try {
        setListings(JSON.parse(saved).slice(0, 4));
      } catch (error) {
        console.error("Recently viewed error:", error);
      }
    }
  }, []);

  if (listings.length === 0) return null;

  return (
    <section className="recent-home-section" aria-labelledby="recently-viewed-heading">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-tag">HISTORY</p>
            <h2 id="recently-viewed-heading" className="section-title">
              Recently <span className="gradient-text-accent">Viewed</span>
            </h2>
            <p className="section-desc">Continue exploring listings you viewed earlier.</p>
          </div>

          <Link href="/recently-viewed" className="view-all-link">
            <span>View All</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="listings-grid">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      </div>
    </section>
  );
}
