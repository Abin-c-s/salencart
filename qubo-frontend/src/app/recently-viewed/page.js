
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Trash2, ArrowLeft } from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ListingCard from "@/components/ListingCard";

export default function RecentlyViewedPage() {
  const [listings, setListings] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem("recentlyViewed");

    if (saved) {
      try {
        setListings(JSON.parse(saved));
      } catch (error) {
        console.error("Recently viewed error:", error);
        setListings([]);
      }
    }
  }, []);

  const clearHistory = () => {
    localStorage.removeItem("recentlyViewed");
    setListings([]);
  };

  return (
    <>
      <Navbar />

      <main className="recently-viewed-container">
        <div className="recently-viewed-header">
          <div>
            <Link href="/explore" className="recently-back-link">
              <ArrowLeft size={16} />
              Back to Explore
            </Link>

            <h1>
              <Clock size={25} />
              Recently Viewed
            </h1>

            <p>Listings you have viewed recently.</p>
          </div>

          {listings.length > 0 && (
            <button
              type="button"
              onClick={clearHistory}
              className="recently-clear-btn"
            >
              <Trash2 size={17} />
              Clear History
            </button>
          )}
        </div>

        {listings.length === 0 ? (
          <div className="recently-empty">
            <Clock size={45} />
            <h2>No Recently Viewed Listings</h2>
            <p>Listings you view will appear here.</p>

            <Link href="/explore" className="btn-primary">
              Explore Listings
            </Link>
          </div>
        ) : (
          <div className="recently-viewed-grid">
            {listings.map((listing) => (
              <div key={listing.id}>
                <ListingCard listing={listing} />
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
