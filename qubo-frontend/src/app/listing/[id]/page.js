
'use client';

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Search, Heart, MessageCircle } from 'lucide-react';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductGallery from '@/components/ProductGallery';
import ProductOverview from '@/components/ProductOverview';
import ProductDescription from '@/components/ProductDescription';
import SellerCard from '@/components/SellerCard';
import SimilarListings from '@/components/SimilarListings';
import API from '@/lib/api';

function ListingDetailsContent() {
    const params = useParams();
    const router = useRouter();

    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [wishlistLoading, setWishlistLoading] = useState(false);
    const [chatLoading, setChatLoading] = useState(false);
    const [offerAmount, setOfferAmount] = useState("");
    const [offerMessage, setOfferMessage] = useState("");
    const [offerLoading, setOfferLoading] = useState(false);
    const [offerSuccess, setOfferSuccess] = useState("");
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        try {
            const savedUser = JSON.parse(localStorage.getItem("user") || "null");
            setCurrentUser(savedUser);
        } catch {
            setCurrentUser(null);
        }
    }, []);

    useEffect(() => {
        const fetchListing = async () => {
            try {
                const response = await API.get(`/api/listings/${params.id}`);

                if (response.data.success) {
                    setListing(response.data.listing);
                } else {
                    setError('Listing Not Found');
                }
            } catch (err) {
                console.error('Listing fetch error:', err);
                setError('Listing Not Found');
            } finally {
                setLoading(false);
            }
        };

        if (params.id) fetchListing();
    }, [params.id]);

    // Save recently viewed listing
    useEffect(() => {
        if (!listing) return;

        try {
            const savedListings = JSON.parse(
                localStorage.getItem('recentlyViewed') || '[]'
            );

            const updatedListing = {
                id: listing.id,
                title: listing.title,
                price: listing.price,
                images: listing.images || [],
                condition: listing.condition,
                locality: listing.locality,
                city: listing.city,
                state: listing.state,
                country: listing.country,
                createdAt: listing.createdAt,
                category: listing.category,
                categoryId: listing.categoryId,
                userId: listing.userId,
            };

            const filteredListings = savedListings.filter(
                (item) => String(item.id) !== String(listing.id)
            );

            const recentlyViewed = [
                updatedListing,
                ...filteredListings,
            ].slice(0, 10);

            localStorage.setItem(
                'recentlyViewed',
                JSON.stringify(recentlyViewed)
            );
        } catch (error) {
            console.error('Recently viewed save error:', error);
        }
    }, [listing]);

    // Fetch wishlist status
    useEffect(() => {
        const fetchWishlistStatus = async () => {
            const token = localStorage.getItem('token');
            if (!token) return;

            try {
                const response = await API.get('/api/wishlist', {
                    headers: { Authorization: `Bearer ${token}` },
                });

                const saved = response.data.wishlist || [];

                setIsWishlisted(
                    saved.some(
                        (item) => String(item.listingId) === String(params.id)
                    )
                );
            } catch (err) {
                console.error('Wishlist status error:', err);
            }
        };

        if (params.id) fetchWishlistStatus();
    }, [params.id]);

    const handleWishlist = async () => {
        const token = localStorage.getItem('token');

        if (!token) {
            router.push(
                `/login?returnTo=${encodeURIComponent(window.location.pathname)}`
            );
            return;
        }

        try {
            setWishlistLoading(true);

            if (isWishlisted) {
                await API.delete(`/api/wishlist/${params.id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                setIsWishlisted(false);
            } else {
                await API.post(
                    `/api/wishlist/${params.id}`,
                    {},
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );

                setIsWishlisted(true);
            }
        } catch (err) {
            console.error('Wishlist update error:', err);
            alert(err.response?.data?.message || 'Wishlist update failed.');
        } finally {
            setWishlistLoading(false);
        }
    };

    const handleMakeOffer = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            router.push(
                `/login?returnTo=${encodeURIComponent(window.location.pathname)}`
            );
            return;
        }

        const amount = Number(offerAmount);

        if (!amount || amount <= 0) {
            alert("Please enter a valid offer amount.");
            return;
        }

        try {
            setOfferLoading(true);
            setOfferSuccess("");

            const response = await API.post(
                "/api/offers",
                {
                    listingId: Number(listing.id),
                    amount,
                    message: offerMessage.trim() || undefined,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data?.success) {
                setOfferSuccess("Your offer has been sent successfully!");
                setOfferAmount("");
                setOfferMessage("");
            }
        } catch (error) {
            alert(
                error.response?.data?.message || "Unable to send your offer."
            );
        } finally {
            setOfferLoading(false);
        }
    };

    if (loading) {
        return (
            <main className="listing-detail-page">
                <Navbar />
                <div
                    className="container"
                    style={{ padding: '80px 0', textAlign: 'center' }}
                >
                    Loading listing...
                </div>
                <Footer />
            </main>
        );
    }

    if (error || !listing) {
        return (
            <main className="listing-detail-page">
                <Navbar />
                <div
                    className="empty-state"
                    style={{ margin: '60px auto', maxWidth: '500px' }}
                >
                    <Search size={44} className="empty-icon" />
                    <h1 className="empty-title">Listing Not Found</h1>
                    <p className="empty-desc">
                        This product may have been removed or is no longer available.
                    </p>
                    <Link href="/explore" className="btn-primary">
                        Explore Listings
                    </Link>
                </div>
                <Footer />
            </main>
        );
    }

    const images = Array.isArray(listing.images) && listing.images.length
        ? listing.images
        : [];

    const seller = {
        id: listing.user?.id || listing.userId,
        name: listing.user?.name || 'QUBO Seller',
        avatar: listing.user?.avatar || '',
        location: [listing.locality, listing.city, listing.state]
            .filter(Boolean)
            .join(', ') || listing.country || 'India',
        phone: listing.user?.phone || '',
    };

    const formattedListing = {
        ...listing,
        category: listing.category?.name || 'Other',
        location: [listing.locality, listing.city, listing.state]
            .filter(Boolean)
            .join(', ') || listing.country || 'India',
        time: new Date(listing.createdAt).toLocaleDateString(),
        price: `₹${Number(listing.price).toLocaleString('en-IN')}`,
        seller,
    };

    return (
        <main className="listing-detail-page">
            <Navbar />

            <div className="container">
                <button
                    type="button"
                    onClick={() => router.back()}
                    className="back-nav-btn"
                >
                    <ArrowLeft size={16} />
                    <span>Back to listings</span>
                </button>

                <div className="listing-layout">
                    <div className="listing-left">
                        <ProductGallery
                            images={images}
                            title={listing.title}
                        />

                        <ProductDescription listing={formattedListing} />
                    </div>

                    <div className="listing-right">
                        <ProductOverview listing={formattedListing} />

                        <button
                            type="button"
                            className={`listing-wishlist-btn ${isWishlisted ? 'active' : ''}`}
                            onClick={handleWishlist}
                            disabled={wishlistLoading}
                        >
                            <Heart
                                size={19}
                                fill={isWishlisted ? 'currentColor' : 'none'}
                            />

                            {wishlistLoading
                                ? 'Please wait...'
                                : isWishlisted
                                    ? 'Remove from Wishlist'
                                    : 'Add to Wishlist'}
                        </button>

                        <SellerCard listing={formattedListing} />

                        {listing.isSold || listing.hasAcceptedOffer || listing.status === "SOLD" ? (
                            <div className="listing-offer-box" style={{ textAlign: "center", padding: "26px 18px", border: "1px solid rgba(239, 68, 68, 0.3)" }}>
                                <h3 style={{ color: "#ef4444", marginBottom: "8px" }}>
                                    {listing.status === "SOLD" ? "Listing Sold" : "Offer Accepted"}
                                </h3>
                                <p style={{ color: "#aaa3c2", margin: 0, fontSize: "14px", lineHeight: "1.5" }}>
                                    An offer has already been accepted for this listing. New offers are no longer permitted.
                                </p>
                            </div>
                        ) : currentUser && Number(currentUser.id) === Number(listing.userId) ? (
                            <div className="listing-offer-box" style={{ textAlign: "center", padding: "24px 18px" }}>
                                <h3 style={{ marginBottom: "8px" }}>Your Listing</h3>
                                <p style={{ color: "#aaa3c2", margin: 0, fontSize: "14px", lineHeight: "1.5" }}>
                                    You are the seller of this listing. You can view all received offers and inquiries in your Messages.
                                </p>
                            </div>
                        ) : (
                            <div className="listing-offer-box">
                                <h3>Make an Offer</h3>
                                <p>Enter the price you would like to offer the seller.</p>

                                <input
                                    type="number"
                                    min="1"
                                    placeholder="Enter offer amount (₹)"
                                    value={offerAmount}
                                    onChange={(e) => setOfferAmount(e.target.value)}
                                />

                                <textarea
                                    placeholder="Add a message (optional)"
                                    value={offerMessage}
                                    onChange={(e) => setOfferMessage(e.target.value)}
                                />

                                <button
                                    type="button"
                                    onClick={handleMakeOffer}
                                    disabled={offerLoading}
                                >
                                    {offerLoading ? "Sending..." : "Send Offer"}
                                </button>
                                {offerSuccess && (
                                    <p className="offer-success">{offerSuccess}</p>
                                )} 
                            </div>
                        )}

                        <button
                            type="button"
                            className="listing-chat-btn"
                            disabled={
                                chatLoading ||
                                Boolean(listing.isSold || listing.hasAcceptedOffer || listing.status === "SOLD") ||
                                Boolean(currentUser && Number(currentUser.id) === Number(listing.userId))
                            }
                            style={
                                (listing.isSold || listing.hasAcceptedOffer || listing.status === "SOLD" || (currentUser && Number(currentUser.id) === Number(listing.userId)))
                                    ? { opacity: 0.6, cursor: "not-allowed" }
                                    : {}
                            }
                            onClick={async () => {
                                const token = localStorage.getItem("token");

                                if (!token) {
                                    router.push(
                                        `/login?returnTo=${encodeURIComponent(window.location.pathname)}`
                                    );
                                    return;
                                }

                                const user = JSON.parse(localStorage.getItem("user") || "null");
                                if (user && Number(user.id) === Number(listing.userId)) {
                                    alert("You cannot chat on your own listing.");
                                    return;
                                }

                                try {
                                    setChatLoading(true);
                                    const response = await API.post(
                                        "/api/chats/conversations",
                                        { listingId: Number(listing.id) },
                                        {
                                             headers: {
                                                 Authorization: `Bearer ${token}`,
                                             },
                                        }
                                    );

                                    if (response.data?.success && response.data?.conversation) {
                                        router.push(`/messages/${response.data.conversation.id}`);
                                    } else {
                                        alert("Unable to open chat.");
                                    }
                                } catch (err) {
                                    console.error("Chat initiation error:", err);
                                    alert(
                                        err.response?.data?.message ||
                                        "Unable to start conversation."
                                    );
                                } finally {
                                    setChatLoading(false);
                                }
                            }}
                        >
                            <MessageCircle size={19} />
                            {listing.isSold || listing.hasAcceptedOffer || listing.status === "SOLD"
                                ? "Listing Closed / Sold"
                                : currentUser && Number(currentUser.id) === Number(listing.userId)
                                    ? "Your Listing"
                                    : chatLoading
                                        ? "Opening Chat..."
                                        : "Chat with Seller"}
                        </button>
                    </div>
                </div>

                <SimilarListings listing={formattedListing} />
            </div>

            <Footer />
        </main>
    );
}

export default function ListingDetailsPage() {
    return (
        <Suspense fallback={<div>Loading listing...</div>}>
            <ListingDetailsContent />
        </Suspense>
    );
}
