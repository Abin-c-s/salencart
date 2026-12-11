
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Save, ArrowLeft } from "lucide-react";
import Link from "next/link";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductInfoFields from "@/components/ProductInfoFields";
import CategorySpecsFields from "@/components/CategorySpecsFields";
import PricingFields from "@/components/PricingFields";
import API from "@/lib/api";

function EditListingContent() {
    const { id } = useParams();
    const router = useRouter();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [listing, setListing] = useState(null);
    const [newImages, setNewImages] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [specs, setSpecs] = useState({});

    const [form, setForm] = useState({
        title: "",
        description: "",
        categoryId: "",
        price: "",
        condition: "",
        isNegotiable: true,
        state: "",
        city: "",
        locality: "",
    });

    useEffect(() => {
        const fetchListing = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                router.push("/login");
                return;
            }

            try {
                const response = await API.get(`/api/listings/${id}`);
                const data = response.data.listing;

                if (
                    String(data.userId) !==
                    String(JSON.parse(localStorage.getItem("user") || "{}").id)
                ) {
                    alert("You cannot edit this listing.");
                    router.push("/dashboard/my-ads");
                    return;
                }

                setListing(data);
                setSpecs(data.specs && typeof data.specs === "object" ? data.specs : {});

                setForm({
                    title: data.title || "",
                    description: data.description || "",
                    categoryId: String(data.categoryId || ""),
                    price: String(data.price || ""),
                    condition: data.condition || "",
                    isNegotiable: data.isNegotiable !== false,
                    state: data.state || "",
                    city: data.city || "",
                    locality: data.locality || "",
                });
            } catch (error) {
                console.error("Fetch listing error:", error);
                alert(
                    error.response?.data?.message || "Failed to load listing"
                );
                router.push("/dashboard/my-ads");
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchListing();
    }, [id, router]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const token = localStorage.getItem("token");

        if (!token) {
            router.push("/login");
            return;
        }

        try {
            setSaving(true);

            const formData = new FormData();

            formData.append("title", form.title.trim());
            formData.append("description", form.description.trim());
            formData.append("categoryId", Number(form.categoryId));
            formData.append("price", Number(form.price));
            formData.append("condition", form.condition);
            formData.append("isNegotiable", String(form.isNegotiable));
            formData.append("state", form.state);
            formData.append("city", form.city);
            formData.append("locality", form.locality);

            const filledSpecs = Object.fromEntries(
                Object.entries(specs).filter(([, v]) => String(v || "").trim() !== "")
            );
            formData.append("specs", JSON.stringify(filledSpecs));

            newImages.forEach((image) => {
                formData.append("images", image);
            });

            const response = await API.put(
                `/api/listings/${id}`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "multipart/form-data",
                    },
                }
            );
            console.log("UPDATED LISTING:", response.data.listing);
            console.log("UPDATED IMAGES:", response.data.listing?.images);

            if (response.data.success) {
                alert("Listing updated successfully!");
                router.push("/dashboard/my-ads");
            }
        } catch (error) {
            console.error("Update listing error:", error);
            alert(
                error.response?.data?.message || "Failed to update listing"
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="container">
                    <p>Loading listing...</p>
                </div>
                <Footer />
            </>
        );
    }

    if (!listing) return null;

    return (
        <main className="sell-page">
            <Navbar />

            <div className="container">
                <div className="sell-container">
                    <Link href="/dashboard/my-ads" className="my-ads-back">
                        <ArrowLeft size={17} />
                        Back to My Ads
                    </Link>

                    <h1>Edit Your Ad</h1>
                    <p>Update your advertisement details.</p>

                    <form onSubmit={handleSubmit} className="sell-form">
                        <ProductInfoFields
                            form={form}
                            onChange={handleChange}
                        />

                        <CategorySpecsFields
                            categoryId={form.categoryId}
                            specs={specs}
                            onSpecChange={(key, value) =>
                                setSpecs((prev) => ({ ...prev, [key]: value }))
                            }
                        />

                        <PricingFields
                            form={form}
                            onChange={handleChange}
                        />

                        {listing.images?.length > 0 && (
                            <section className="form-card">
                                <h2 className="form-card-title">
                                    Current Photos
                                </h2>

                                <div className="edit-listing-images">
                                    {listing.images.map((image, index) => (
                                        <img
                                            key={index}
                                            src={image}
                                            alt={`${listing.title} ${index + 1}`}
                                        />
                                    ))}
                                </div>
                            </section>
                        )}

                        <section className="form-card">
                            <h2 className="form-card-title">
                                Replace Product Photos
                            </h2>

                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={(e) => {
                                    const files = Array.from(
                                        e.target.files || []
                                    ).slice(0, 5);

                                    setNewImages(files);

                                    setImagePreviews(
                                        files.map((file) =>
                                            URL.createObjectURL(file)
                                        )
                                    );
                                }}
                            />

                            {imagePreviews.length > 0 && (
                                <div className="edit-listing-images">
                                    {imagePreviews.map((image, index) => (
                                        <img
                                            key={index}
                                            src={image}
                                            alt={`New photo ${index + 1}`}
                                        />
                                    ))}
                                </div>
                            )}

                            <p>
                                Select up to 5 new photos. New photos will
                                replace existing photos.
                            </p>
                        </section>

                        <div className="form-actions">
                            <button
                                type="submit"
                                className="btn-primary btn-publish"
                                disabled={saving}
                            >
                                <Save size={18} />
                                {saving ? "Saving..." : "Save Changes"}
                            </button>

                            <Link
                                href="/dashboard/my-ads"
                                className="btn-cancel-link"
                            >
                                Cancel
                            </Link>
                        </div>
                    </form>
                </div>
            </div>

            <Footer />
        </main>
    );
}

export default function EditListingPage() {
    return (
        <Suspense fallback={<div>Loading edit page...</div>}>
            <EditListingContent />
        </Suspense>
    );
}
