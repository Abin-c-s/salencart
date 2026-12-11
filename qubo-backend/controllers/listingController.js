
const prisma = require("../config/prisma");
const cloudinary = require("../config/cloudinary");

// Parse specs JSON safely from string or object
function parseSpecs(rawSpecs) {
    if (!rawSpecs) return null;
    if (typeof rawSpecs === "object") return rawSpecs;
    try {
        const parsed = JSON.parse(rawSpecs);
        return typeof parsed === "object" && parsed !== null ? parsed : null;
    } catch {
        return null;
    }
}

// Parse boolean flag safely from multipart form fields
function parseNegotiable(value, fallback = true) {
    if (value === undefined || value === null || value === "") return fallback;
    if (typeof value === "boolean") return value;
    return String(value).toLowerCase() !== "false";
}

// Format listing with sold / accepted-offer flags
function formatListingFlags(listing) {
    const hasAcceptedOffer = Boolean(listing.offers && listing.offers.length > 0);
    const isSold = listing.status === "SOLD" || hasAcceptedOffer;
    return {
        ...listing,
        hasAcceptedOffer,
        isSold,
    };
}

// Compute simple location proximity rank: 0 = same city, 1 = same state, 2 = farther away
function getProximityRank(listing, nearCity, nearState) {
    const cityNorm = (nearCity || "").trim().toLowerCase();
    const stateNorm = (nearState || "").trim().toLowerCase();
    const itemCity = (listing.city || "").trim().toLowerCase();
    const itemState = (listing.state || "").trim().toLowerCase();

    if (cityNorm && itemCity && (itemCity.includes(cityNorm) || cityNorm.includes(itemCity))) {
        return 0;
    }
    if (stateNorm && itemState && (itemState.includes(stateNorm) || stateNorm.includes(itemState))) {
        return 1;
    }
    return 2;
}

const MULTI_SPEC_KEYS = [
    "vehicleType", "brand", "fuel", "transmission", "owners",
    "deviceType", "warranty",
    "listingType", "propertyType", "bhk", "bathrooms", "furnishing", "projectStatus", "listedBy", "carParking", "facing",
    "itemType", "material", "gender", "size",
    "jobRole", "jobType", "salaryPeriod", "experience",
    "serviceType", "serviceMode",
];

// Extract numeric value from spec strings like "4,500 km" or "1250 sq.ft"
function extractNumber(val) {
    if (val === undefined || val === null || val === "") return null;
    const cleaned = String(val).replace(/[^0-9.]/g, "");
    if (!cleaned) return null;
    const num = Number(cleaned);
    return Number.isFinite(num) ? num : null;
}

// Check category specification filters (multi-select checkboxes + ranges)
function matchesSpecFilters(listing, query) {
    const specs = listing.specs && typeof listing.specs === "object" ? listing.specs : {};
    const textFallback = `${listing.title || ""} ${listing.description || ""}`.toLowerCase();

    for (const key of MULTI_SPEC_KEYS) {
        const raw = query[key];
        if (!raw || !String(raw).trim()) continue;

        const targets = String(raw)
            .split(",")
            .map((v) => v.trim().toLowerCase())
            .filter(Boolean);

        const specVal = String(specs[key] || "").trim().toLowerCase();

        const matched = targets.some((target) => {
            if (specVal) {
                if (key === "brand" || key === "model") {
                    return specVal.includes(target);
                }
                return specVal === target;
            }
            if (["brand", "bhk", "furnishing"].includes(key)) {
                return textFallback.includes(target);
            }
            return false;
        });

        if (!matched) return false;
    }

    // Range filters: year, kmDriven, area
    if (query.minYear || query.maxYear) {
        let yearNum = extractNumber(specs.year);
        if (!yearNum) {
            const match = (listing.title || "").match(/\b(19\d{2}|20\d{2})\b/);
            yearNum = match ? Number(match[1]) : null;
        }
        if (!yearNum) return false;
        if (query.minYear && yearNum < Number(query.minYear)) return false;
        if (query.maxYear && yearNum > Number(query.maxYear)) return false;
    }

    if (query.minKm || query.maxKm) {
        const kmNum = extractNumber(specs.kmDriven);
        if (kmNum === null) return false;
        if (query.minKm && kmNum < Number(query.minKm)) return false;
        if (query.maxKm && kmNum > Number(query.maxKm)) return false;
    }

    if (query.minArea || query.maxArea) {
        const areaNum = extractNumber(specs.area);
        if (areaNum === null) return false;
        if (query.minArea && areaNum < Number(query.minArea)) return false;
        if (query.maxArea && areaNum > Number(query.maxArea)) return false;
    }

    return true;
}

// Create Listing


const createListing = async (req, res) => {
    let uploadedImages = [];

    try {
        const {
            title,
            description,
            price,
            condition,
            categoryId,
            state,
            city,
            locality,
            isNegotiable,
            specs,
        } = req.body;

        if (!title || !description || price === undefined || !categoryId || !state || !city) {
            return res.status(400).json({
                success: false,
                message: "Title, description, price, category, state and city are required",
            });
        }

        if (!Number.isFinite(Number(price)) || Number(price) < 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid price",
            });
        }

        const category = await prisma.category.findUnique({
            where: { id: Number(categoryId) },
        });

        if (!category || !category.isActive) {
            return res.status(404).json({
                success: false,
                message: "Category not found or inactive",
            });
        }

        const files = req.files || [];

        for (const file of files) {
            const result = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    {
                        folder: "qubo/listings",
                        resource_type: "image",
                    },
                    (error, result) => {
                        if (error) reject(error);
                        else resolve(result);
                    }
                );

                stream.end(file.buffer);
            });

            uploadedImages.push({
                url: result.secure_url,
                publicId: result.public_id,
            });
        }

        const listing = await prisma.listing.create({
            data: {
                title,
                description,
                price: Number(price),
                condition,
                categoryId: Number(categoryId),
                country: "India",
                state: state.trim(),
                city: city.trim(),
                locality: locality ? locality.trim() : null,
                images: uploadedImages.map((image) => image.url),
                isNegotiable: parseNegotiable(isNegotiable, true),
                specs: parseSpecs(specs),
                expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                userId: req.user.userId,
            },
            include: {
                category: true,
                user: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        res.status(201).json({
            success: true,
            message: "Listing created successfully",
            listing,
        });

    } catch (error) {
        console.error("Create listing error:", error);

        // Remove uploaded Cloudinary images if listing creation fails
        await Promise.all(
            uploadedImages.map((image) =>
                cloudinary.uploader.destroy(image.publicId).catch(console.error)
            )
        );

        res.status(500).json({
            success: false,
            message: error.message || "Failed to create listing",
        });
    }
};


const getListings = async (req, res) => {
    try {
        const listings = await prisma.listing.findMany({
            where: {
                status: { in: ["ACTIVE", "SOLD"] },
            },
            include: {
                category: true,
                user: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                offers: {
                    where: { status: "ACCEPTED" },
                    select: { id: true },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        const formattedListings = listings.map((l) => ({
            ...l,
            hasAcceptedOffer: Boolean(l.offers && l.offers.length > 0),
            isSold: l.status === "SOLD" || Boolean(l.offers && l.offers.length > 0),
        }));

        res.status(200).json({
            success: true,
            count: formattedListings.length,
            listings: formattedListings,
        });

    } catch (error) {
        console.error("Get listings error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch listings",
        });
    }
};

const getListingById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid listing ID",
            });
        }

        const listing = await prisma.listing.findUnique({
            where: { id },
            include: {
                category: true,
                user: {
                    select: {
                        id: true,
                        name: true,
                        phone: true,
                        avatar: true,
                    },
                },
                offers: {
                    where: { status: "ACCEPTED" },
                    select: { id: true, amount: true },
                },
            },
        });

        if (!listing || (listing.status !== "ACTIVE" && listing.status !== "SOLD")) {
            return res.status(404).json({
                success: false,
                message: "Listing not found",
            });
        }

        // Increment view count (non-blocking)
        await prisma.listing.update({
            where: { id },
            data: { views: { increment: 1 } },
        }).catch(() => {});

        const formatted = formatListingFlags({
            ...listing,
            views: (listing.views || 0) + 1,
        });

        res.status(200).json({
            success: true,
            listing: formatted,
        });

    } catch (error) {
        console.error("Get listing error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch listing",
        });
    }
};

// Get listings by category
const getListingsByCategory = async (req, res) => {
    try {
        const categoryId = Number(req.params.categoryId);

        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID",
            });
        }

        const listings = await prisma.listing.findMany({
            where: {
                categoryId: categoryId,
                status: "ACTIVE",
            },
            include: {
                category: true,
                user: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        res.status(200).json({
            success: true,
            count: listings.length,
            listings,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch category listings",
        });
    }
};

// Get listings created by logged-in user
const getMyListings = async (req, res) => {
    try {
        const userId = req.user.userId;

        const listings = await prisma.listing.findMany({
            where: {
                userId: userId,
            },
            include: {
                category: true,
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        res.status(200).json({
            success: true,
            count: listings.length,
            listings,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch your listings",
        });
    }
};

// Update listing

const updateListing = async (req, res) => {
    let uploadedImages = [];

    try {
        const listingId = Number(req.params.id);
        const userId = req.user.userId;

        if (!Number.isInteger(listingId) || listingId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid listing ID",
            });
        }

        const existingListing = await prisma.listing.findUnique({
            where: { id: listingId },
        });

        if (!existingListing) {
            return res.status(404).json({
                success: false,
                message: "Listing not found",
            });
        }

        if (existingListing.userId !== userId) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this listing",
            });
        }

        const {
            title,
            description,
            price,
            condition,
            categoryId,
            state,
            city,
            locality,
            isNegotiable,
            specs,
        } = req.body;

        if (price !== undefined &&
            (!Number.isFinite(Number(price)) || Number(price) < 0)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid price",
            });
        }

        if (categoryId !== undefined) {
            const category = await prisma.category.findFirst({
                where: {
                    id: Number(categoryId),
                    isActive: true,
                },
            });

            if (!category) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid or inactive category",
                });
            }
        }

        const files = req.files || [];

        for (const file of files) {
            const result = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    {
                        folder: "qubo/listings",
                        resource_type: "image",
                    },
                    (error, result) => {
                        if (error) reject(error);
                        else resolve(result);
                    }
                );

                stream.end(file.buffer);
            });

            uploadedImages.push(result.secure_url);
        }

        const updatedListing = await prisma.listing.update({
            where: { id: listingId },
            data: {
                ...(title !== undefined && { title: title.trim() }),
                ...(description !== undefined && {
                    description: description.trim(),
                }),
                ...(price !== undefined && { price: Number(price) }),
                ...(condition !== undefined && { condition }),
                ...(categoryId !== undefined && {
                    categoryId: Number(categoryId),
                }),
                ...(state !== undefined && { state: state.trim() }),
                ...(city !== undefined && { city: city.trim() }),
                ...(locality !== undefined && {
                    locality: locality.trim() || null,
                }),
                ...(isNegotiable !== undefined && {
                    isNegotiable: parseNegotiable(isNegotiable, true),
                }),
                ...(specs !== undefined && {
                    specs: parseSpecs(specs),
                }),
                ...(uploadedImages.length > 0 && {
                    images: uploadedImages,
                }),
            },
            include: {
                category: true,
            },
        });

        return res.status(200).json({
            success: true,
            message: "Listing updated successfully",
            listing: updatedListing,
        });
    } catch (error) {
        console.error("Update listing error:", error);

        // Clean up newly uploaded images if update fails
        await Promise.all(
            uploadedImages.map((url) => {
                const publicId = url
                    .split("/")
                    .slice(-2)
                    .join("/")
                    .replace(/\.[^/.]+$/, "");

                return cloudinary.uploader
                    .destroy(publicId)
                    .catch(console.error);
            })
        );

        return res.status(500).json({
            success: false,
            message: "Failed to update listing",
        });
    }
};


// Delete listing (soft delete)
const deleteListing = async (req, res) => {
    try {
        const listingId = Number(req.params.id);
        const userId = req.user.userId;

        if (!Number.isInteger(listingId) || listingId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid listing ID",
            });
        }

        const existingListing = await prisma.listing.findUnique({
            where: {
                id: listingId,
            },
        });

        if (!existingListing) {
            return res.status(404).json({
                success: false,
                message: "Listing not found",
            });
        }

        if (existingListing.userId !== userId) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this listing",
            });
        }

        await prisma.listing.update({
            where: {
                id: listingId,
            },
            data: {
                status: "INACTIVE",
            },
        });

        res.status(200).json({
            success: true,
            message: "Listing deleted successfully",
        });
    } catch (error) {
        console.error("Delete listing error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete listing",
        });
    }
};


// Mark listing as sold
const markListingAsSold = async (req, res) => {
    try {
        const listingId = Number(req.params.id);
        const userId = req.user.userId;

        if (!Number.isInteger(listingId) || listingId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid listing ID",
            });
        }

        const listing = await prisma.listing.findUnique({
            where: { id: listingId },
        });

        if (!listing) {
            return res.status(404).json({
                success: false,
                message: "Listing not found",
            });
        }

        if (listing.userId !== userId) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this listing",
            });
        }

        if (listing.status !== "ACTIVE") {
            return res.status(400).json({
                success: false,
                message: "Only active listings can be marked as sold",
            });
        }

        await prisma.listing.update({
            where: { id: listingId },
            data: { status: "SOLD" },
        });

        return res.status(200).json({
            success: true,
            message: "Listing marked as sold successfully",
        });
    } catch (error) {
        console.error("Mark listing as sold error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to mark listing as sold",
        });
    }
};


// Get public seller profile and active listings
const getSellerProfile = async (req, res) => {

    try {
        const sellerId = Number(req.params.sellerId);

        if (!Number.isInteger(sellerId) || sellerId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid seller ID",
            });
        }

        const seller = await prisma.user.findUnique({
            where: {
                id: sellerId,
            },
            select: {
                id: true,
                name: true,
                avatar: true,
                location: true,
                createdAt: true,
                listings: {
                    where: {
                        status: "ACTIVE",
                    },
                    include: {
                        category: true,
                    },
                    orderBy: {
                        createdAt: "desc",
                    },
                },
            },
        });

        if (!seller) {
            return res.status(404).json({
                success: false,
                message: "Seller not found",
            });
        }

        const { listings, ...sellerInfo } = seller;

        return res.status(200).json({
            success: true,
            seller: sellerInfo,
            count: listings.length,
            listings,
        });

    } catch (error) {
        console.error("Get seller profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch seller profile",
        });
    }
};


// Search and filter listings

const searchListings = async (req, res) => {
    try {
        const {
            search,
            categoryId,
            excludeId,
            minPrice,
            maxPrice,
            country,
            state,
            city,
            locality,
            nearCity,
            nearState,
            condition,
            sort = "newest",
            page = 1,
            limit = 10,
        } = req.query;

        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        if (
            !Number.isInteger(pageNumber) ||
            pageNumber < 1 ||
            !Number.isInteger(limitNumber) ||
            limitNumber < 1 ||
            limitNumber > 50
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid page or limit",
            });
        }

        const where = {
            status: "ACTIVE",
        };

        // Exclude specific listing (e.g. for Similar Listings)
        if (excludeId !== undefined && Number.isInteger(Number(excludeId))) {
            where.id = { not: Number(excludeId) };
        }

        // Location filters (partial match for flexibility across district/city names)
        if (city && city.trim()) {
            where.city = { contains: city.trim() };
        }

        if (state && state.trim()) {
            where.state = { contains: state.trim() };
        }

        if (country && country.trim()) {
            where.country = { equals: country.trim() };
        }

        if (locality && locality.trim()) {
            where.locality = { contains: locality.trim() };
        }

        // Search by title or description
        if (search && search.trim()) {
            where.OR = [
                {
                    title: {
                        contains: search.trim(),
                    },
                },
                {
                    description: {
                        contains: search.trim(),
                    },
                },
            ];
        }

        // Category filter
        if (categoryId !== undefined) {
            const categoryNumber = Number(categoryId);

            if (!Number.isInteger(categoryNumber) || categoryNumber <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category ID",
                });
            }

            where.categoryId = categoryNumber;
        }

        // Condition filter (map New -> New/Brand New, Used -> Used/Good)
        if (condition !== undefined && condition.trim()) {
            const trimmedCond = condition.trim();
            if (trimmedCond === "New" || trimmedCond === "Brand New") {
                where.condition = { in: ["New", "Brand New"] };
            } else if (trimmedCond === "Used") {
                where.condition = { in: ["Used", "Good"] };
            } else {
                where.condition = trimmedCond;
            }
        }

        // Price filter
        if (minPrice !== undefined || maxPrice !== undefined) {
            where.price = {};

            if (minPrice !== undefined) {
                const min = Number(minPrice);

                if (!Number.isFinite(min) || min < 0) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid minimum price",
                    });
                }

                where.price.gte = min;
            }

            if (maxPrice !== undefined) {
                const max = Number(maxPrice);

                if (!Number.isFinite(max) || max < 0) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid maximum price",
                    });
                }

                where.price.lte = max;
            }

            if (
                minPrice !== undefined &&
                maxPrice !== undefined &&
                Number(minPrice) > Number(maxPrice)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Minimum price cannot exceed maximum price",
                });
            }
        }

        // Sorting (Featured listings appear first for newest / nearby views)
        let orderBy = [{ isFeatured: "desc" }, { createdAt: "desc" }];

        if (sort === "oldest") {
            orderBy = { createdAt: "asc" };
        } else if (sort === "price_low") {
            orderBy = { price: "asc" };
        } else if (sort === "price_high") {
            orderBy = { price: "desc" };
        } else if (sort !== "newest" && sort !== "nearby") {
            return res.status(400).json({
                success: false,
                message: "Invalid sort option",
            });
        }

        const RANGE_SPEC_KEYS = ["minYear", "maxYear", "minKm", "maxKm", "minArea", "maxArea"];
        const hasSpecFilters = [...MULTI_SPEC_KEYS, ...RANGE_SPEC_KEYS].some(
            (key) => req.query[key] && String(req.query[key]).trim() !== ""
        );
        const hasProximity = Boolean((nearCity && nearCity.trim()) || (nearState && nearState.trim()));

        const skip = (pageNumber - 1) * limitNumber;

        let paginatedListings = [];
        let total = 0;

        if (hasSpecFilters || hasProximity) {
            const allMatching = await prisma.listing.findMany({
                where,
                include: {
                    category: true,
                    user: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    offers: {
                        where: { status: "ACCEPTED" },
                        select: { id: true },
                    },
                },
                orderBy,
            });

            let filtered = hasSpecFilters
                ? allMatching.filter((item) => matchesSpecFilters(item, req.query))
                : allMatching;

            if (hasProximity) {
                filtered = filtered
                    .map((item) => ({
                        ...item,
                        proximityRank: getProximityRank(item, nearCity, nearState),
                    }))
                    .sort((a, b) => {
                        if (a.proximityRank !== b.proximityRank) {
                            return a.proximityRank - b.proximityRank;
                        }
                        if (Boolean(b.isFeatured) !== Boolean(a.isFeatured)) {
                            return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
                        }
                        return 0;
                    });
            }

            total = filtered.length;
            paginatedListings = filtered.slice(skip, skip + limitNumber);
        } else {
            const [listings, count] = await Promise.all([
                prisma.listing.findMany({
                    where,
                    include: {
                        category: true,
                        user: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                        offers: {
                            where: { status: "ACCEPTED" },
                            select: { id: true },
                        },
                    },
                    orderBy,
                    skip,
                    take: limitNumber,
                }),
                prisma.listing.count({ where }),
            ]);
            paginatedListings = listings;
            total = count;
        }

        const formattedListings = paginatedListings.map(formatListingFlags);

        res.status(200).json({
            success: true,
            total,
            page: pageNumber,
            limit: limitNumber,
            totalPages: Math.max(1, Math.ceil(total / limitNumber)),
            count: formattedListings.length,
            listings: formattedListings,
        });

    } catch (error) {
        console.error("Search listings error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to search listings",
        });
    }
};

// Report a suspicious or spam listing
const reportListing = async (req, res) => {
    try {
        const listingId = Number(req.params.id);
        const userId = req.user.userId;
        const { reason, details } = req.body;

        if (!Number.isInteger(listingId) || listingId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid listing ID",
            });
        }

        if (!reason || !reason.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please select a reason for reporting",
            });
        }

        const listing = await prisma.listing.findUnique({
            where: { id: listingId },
            select: { id: true, userId: true },
        });

        if (!listing) {
            return res.status(404).json({
                success: false,
                message: "Listing not found",
            });
        }

        if (listing.userId === userId) {
            return res.status(400).json({
                success: false,
                message: "You cannot report your own listing",
            });
        }

        const report = await prisma.report.create({
            data: {
                listingId,
                userId,
                reason: reason.trim(),
                details: details ? details.trim() : null,
            },
        });

        return res.status(201).json({
            success: true,
            message: "Thank you. Your report has been submitted for review.",
            report,
        });
    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "You have already reported this listing.",
            });
        }

        console.error("Report listing error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to submit report",
        });
    }
};

// Toggle Featured / Boost status for own listing
const toggleFeatured = async (req, res) => {
    try {
        const listingId = Number(req.params.id);
        const userId = req.user.userId;

        if (!Number.isInteger(listingId) || listingId <= 0) {
            return res.status(400).json({ success: false, message: "Invalid listing ID" });
        }

        const listing = await prisma.listing.findUnique({ where: { id: listingId } });
        if (!listing) {
            return res.status(404).json({ success: false, message: "Listing not found" });
        }
        if (listing.userId !== userId) {
            return res.status(403).json({ success: false, message: "Not authorized" });
        }

        const updated = await prisma.listing.update({
            where: { id: listingId },
            data: { isFeatured: !listing.isFeatured },
        });

        return res.status(200).json({
            success: true,
            message: updated.isFeatured ? "Listing boosted as Featured!" : "Featured status removed",
            listing: updated,
        });
    } catch (error) {
        console.error("Toggle featured error:", error);
        return res.status(500).json({ success: false, message: "Failed to update featured status" });
    }
};

// Renew own listing for another 30 days
const renewListing = async (req, res) => {
    try {
        const listingId = Number(req.params.id);
        const userId = req.user.userId;

        if (!Number.isInteger(listingId) || listingId <= 0) {
            return res.status(400).json({ success: false, message: "Invalid listing ID" });
        }

        const listing = await prisma.listing.findUnique({ where: { id: listingId } });
        if (!listing) {
            return res.status(404).json({ success: false, message: "Listing not found" });
        }
        if (listing.userId !== userId) {
            return res.status(403).json({ success: false, message: "Not authorized" });
        }

        const nextExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        const updated = await prisma.listing.update({
            where: { id: listingId },
            data: {
                expiresAt: nextExpiry,
                ...(listing.status === "INACTIVE" && { status: "ACTIVE" }),
            },
        });

        return res.status(200).json({
            success: true,
            message: "Listing renewed for 30 days!",
            listing: updated,
        });
    } catch (error) {
        console.error("Renew listing error:", error);
        return res.status(500).json({ success: false, message: "Failed to renew listing" });
    }
};

module.exports = {
    createListing,
    getListings,
    getListingById,
    getListingsByCategory,
    getMyListings,
    updateListing,
    deleteListing,
    markListingAsSold,
    searchListings,
    getSellerProfile,
    reportListing,
    toggleFeatured,
    renewListing,
};