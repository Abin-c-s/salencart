
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, ArrowLeft, Pencil, Trash2, CheckCircle, Sparkles, RotateCw } from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import API from "@/lib/api";

export default function MyAdsPage() {
  const router = useRouter();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);

  const fetchListings = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    try {
      setLoading(true);

      const response = await API.get("/api/listings/my-listings", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setListings(response.data.listings || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load your ads"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const markAsSold = async (id) => {
    if (!window.confirm("Are you sure you want to mark this ad as sold?")) {
      return;
    }

    try {
      setActionLoading(id);
      const token = localStorage.getItem("token");

      await API.patch(
        `/api/listings/${id}/sold`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setListings((prev) =>
        prev.map((listing) =>
          listing.id === id
            ? { ...listing, status: "SOLD" }
            : listing
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update listing");
    } finally {
      setActionLoading(null);
    }
  };

  const deleteAd = async (id) => {
    if (!window.confirm("Are you sure you want to delete this ad?")) {
      return;
    }

    try {
      setActionLoading(id);
      const token = localStorage.getItem("token");

      await API.delete(`/api/listings/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setListings((prev) =>
        prev.map((listing) =>
          listing.id === id
            ? { ...listing, status: "INACTIVE" }
            : listing
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete listing");
    } finally {
      setActionLoading(null);
    }
  };

  const toggleBoost = async (id) => {
    try {
      setActionLoading(id);
      const token = localStorage.getItem("token");
      const res = await API.patch(
        `/api/listings/${id}/boost`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.success) {
        setListings((prev) =>
          prev.map((listing) =>
            listing.id === id
              ? { ...listing, isFeatured: res.data.listing.isFeatured }
              : listing
          )
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update featured status");
    } finally {
      setActionLoading(null);
    }
  };

  const renewAd = async (id) => {
    try {
      setActionLoading(id);
      const token = localStorage.getItem("token");
      const res = await API.patch(
        `/api/listings/${id}/renew`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.success) {
        setListings((prev) =>
          prev.map((listing) =>
            listing.id === id
              ? {
                  ...listing,
                  status: res.data.listing.status,
                  expiresAt: res.data.listing.expiresAt,
                }
              : listing
          )
        );
        alert("Ad renewed for 30 days!");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to renew listing");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <main>
      <Navbar />

      <section className="my-ads-container">
        <div className="my-ads-header">
          <div>
            <Link href="/dashboard" className="my-ads-back">
              <ArrowLeft size={17} /> Dashboard
            </Link>
            <h1>My Ads</h1>
            <p>Manage all your QUBO advertisements.</p>
          </div>

          <Link href="/sell" className="my-ads-add-btn">
            <Plus size={18} /> Post New Ad
          </Link>
        </div>

        {loading ? (
          <p>Loading your ads...</p>
        ) : error ? (
          <p>{error}</p>
        ) : listings.length === 0 ? (
          <div className="my-ads-empty">
            <h2>No Ads Yet</h2>
            <p>Your advertisements will appear here.</p>
            <Link href="/sell">Post Your First Ad</Link>
          </div>
        ) : (
          <div className="my-ads-list">
            {listings.map((listing) => (
              <article className="my-ad-card" key={listing.id}>
                <div className="my-ad-image">
                  {listing.images?.[0] ? (
                    <img src={listing.images[0]} alt={listing.title} />
                  ) : (
                    <div>No Image</div>
                  )}
                </div>

                <div className="my-ad-info">
                  <span className={`my-ad-status ${listing.status?.toLowerCase()}`}>
                    {listing.status}
                  </span>

                  <h2>{listing.title}</h2>
                  <h3>₹{Number(listing.price).toLocaleString("en-IN")}</h3>

                  <p>
                    {listing.city}, {listing.state}
                  </p>

                  <div className="my-ad-actions">
                    <Link
                      href={`/listing/${listing.id}`}
                      className="my-ad-view-btn"
                    >
                      View Ad
                    </Link>

                    {listing.status === "ACTIVE" && (
                      <>
                        <Link
                          href={`/edit-listing/${listing.id}`}
                          className="my-ad-edit-btn"
                        >
                          <Pencil size={15} /> Edit
                        </Link>

                        <button
                          type="button"
                          onClick={() => toggleBoost(listing.id)}
                          disabled={actionLoading === listing.id}
                          className={`my-ad-boost-btn ${listing.isFeatured ? "active" : ""}`}
                        >
                          <Sparkles size={15} /> {listing.isFeatured ? "Featured" : "Boost Ad"}
                        </button>

                        <button
                          type="button"
                          onClick={() => renewAd(listing.id)}
                          disabled={actionLoading === listing.id}
                          className="my-ad-renew-btn"
                        >
                          <RotateCw size={15} /> Renew
                        </button>

                        <button
                          type="button"
                          onClick={() => markAsSold(listing.id)}
                          disabled={actionLoading === listing.id}
                          className="my-ad-sold-btn"
                        >
                          <CheckCircle size={15} /> Mark Sold
                        </button>
                      </>
                    )}

                    {listing.status === "INACTIVE" && (
                      <button
                        type="button"
                        onClick={() => renewAd(listing.id)}
                        disabled={actionLoading === listing.id}
                        className="my-ad-renew-btn"
                      >
                        <RotateCw size={15} /> Reactivate
                      </button>
                    )}

                    {listing.status !== "INACTIVE" && (
                      <button
                        type="button"
                        onClick={() => deleteAd(listing.id)}
                        disabled={actionLoading === listing.id}
                        className="my-ad-delete-btn"
                      >
                        <Trash2 size={15} /> Delete
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}
