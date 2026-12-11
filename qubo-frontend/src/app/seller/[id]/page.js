
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import API from "@/lib/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ListingCard from "@/components/ListingCard";
import {
  UserRound,
  CalendarDays,
  Package,
  Star,
  Send,
} from "lucide-react";

export default function SellerProfilePage() {
  const { id } = useParams();

  const [seller, setSeller] = useState(null);
  const [listings, setListings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  const [eligibility, setEligibility] = useState(null);
  const [checkingEligibility, setCheckingEligibility] = useState(true);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReviews = async () => {
    try {
      const response = await API.get(`/api/reviews/${id}`);

      setReviews(response.data.reviews || []);
      setAverageRating(response.data.averageRating || 0);
      setTotalReviews(response.data.totalReviews || 0);
    } catch (err) {
      console.error("Reviews fetch error:", err);
    }
  };

  const fetchEligibility = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setEligibility({ canReview: false, reason: "login" });
      setCheckingEligibility(false);
      return;
    }

    try {
      const response = await API.get(
        `/api/reviews/${id}/eligibility`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setEligibility(response.data);
    } catch (err) {
      console.error("Review eligibility error:", err);
      setEligibility({
        canReview: false,
        reason: "Unable to check review eligibility.",
      });
    } finally {
      setCheckingEligibility(false);
    }
  };

  useEffect(() => {
    if (!id) return;

    const fetchSeller = async () => {
      try {
        const [sellerResponse] = await Promise.all([
          API.get(`/api/listings/seller/${id}`),
          fetchReviews(),
        ]);

        setSeller(sellerResponse.data.seller);
        setListings(sellerResponse.data.listings || []);

        await fetchEligibility();
      } catch (err) {
        console.error("Seller profile error:", err);
        setError("Unable to load seller profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchSeller();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login to submit a review.");
      return;
    }

    try {
      setSubmitting(true);

      await API.post(
        `/api/reviews/${id}`,
        {
          rating,
          comment: comment.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Review submitted successfully!");

      setRating(5);
      setComment("");

      await Promise.all([
        fetchReviews(),
        fetchEligibility(),
      ]);
    } catch (err) {
      console.error("Review submission error:", err);

      alert(
        err.response?.data?.message ||
        "Unable to submit review. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (value) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        size={18}
        fill={index < Math.round(value) ? "#F59E0B" : "none"}
        color={index < Math.round(value) ? "#F59E0B" : "#9CA3AF"}
      />
    ));
  };

  return (
    <>
      <Navbar />

      <main className="seller-profile-container">
        {loading ? (
          <p>Loading seller profile...</p>
        ) : error ? (
          <p>{error}</p>
        ) : seller ? (
          <>
            <section className="seller-profile-header">
              <div className="seller-avatar">
                <UserRound size={42} />
              </div>

              <div className="seller-info">
                <h1>{seller.name}</h1>
                <p>QUBO Seller</p>

                <div className="seller-meta">
                  <span>
                    <CalendarDays size={16} />
                    Joined{" "}
                    {new Date(seller.createdAt).toLocaleDateString("en-IN", {
                      month: "long",
                      year: "numeric",
                    })}
                  </span>

                  <span>
                    <Package size={16} />
                    {listings.length} Active Ads
                  </span>
                </div>

                <div className="seller-rating-summary">
                  <div className="seller-rating-stars">
                    {renderStars(averageRating)}
                  </div>

                  <strong>{averageRating.toFixed(1)} / 5</strong>
                  <span>({totalReviews} reviews)</span>
                </div>
              </div>
            </section>

            <section className="seller-reviews-section">
              <h2>Seller Reviews & Ratings</h2>

              {checkingEligibility ? (
                <p>Checking review eligibility...</p>
              ) : eligibility?.canReview ? (
                <div className="seller-review-form">
                  <h3>Rate this seller</h3>

                  <form onSubmit={handleReviewSubmit}>
                    <div className="review-star-input">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setRating(value)}
                          aria-label={`Rate ${value} stars`}
                        >
                          <Star
                            size={28}
                            fill={value <= rating ? "#F59E0B" : "none"}
                            color={value <= rating ? "#F59E0B" : "#9CA3AF"}
                          />
                        </button>
                      ))}
                    </div>

                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your experience with this seller..."
                      rows={4}
                    />

                    <button
                      type="submit"
                      disabled={submitting}
                      className="review-submit-btn"
                    >
                      <Send size={16} />
                      {submitting ? "Submitting..." : "Submit Review"}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="seller-review-form">
                  <h3>Review Status</h3>

                  {eligibility?.alreadyReviewed ? (
                    <p>You have already reviewed this seller. Thank you for your feedback!</p>
                  ) : eligibility?.reason === "login" ? (
                    <p>Please login to review this seller.</p>
                  ) : (
                    <p>
                      {eligibility?.reason ||
                        "You are not eligible to review this seller."}
                    </p>
                  )}
                </div>
              )}

              <div className="seller-reviews-list">
                <h3>Customer Reviews ({totalReviews})</h3>

                {reviews.length === 0 ? (
                  <p className="seller-empty">
                    No reviews yet. Be the first to review this seller!
                  </p>
                ) : (
                  reviews.map((review) => (
                    <article
                      className="seller-review-card"
                      key={review.id}
                    >
                      <div className="review-buyer-info">
                        <div className="review-buyer-avatar">
                          <UserRound size={20} />
                        </div>

                        <div>
                          <strong>{review.buyer.name}</strong>
                          <span>
                            {new Date(review.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </span>
                        </div>
                      </div>

                      <div className="review-stars">
                        {renderStars(review.rating)}
                      </div>

                      {review.comment && <p>{review.comment}</p>}
                    </article>
                  ))
                )}
              </div>
            </section>

            <section className="seller-listings-section">
              <h2>Ads by {seller.name}</h2>

              {listings.length === 0 ? (
                <p className="seller-empty">
                  This seller has no active listings.
                </p>
              ) : (
                <div className="seller-listings-grid">
                  {listings.map((listing) => (
                    <div key={listing.id}>
                      <ListingCard listing={listing} />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : null}
      </main>

      <Footer />
    </>
  );
}
