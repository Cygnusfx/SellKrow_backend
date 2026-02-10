import prisma from '../config/prisma.js';

export const createListing = async (req, res) => {
    try {
        const {
            title,
            description,
            mediaUrls,
            adData,
            price,
            latitude,
            longitude,
            address,
            startingDate,
            endingDate,
            userId,
        } = req.body;

        // console.log(req.body);

        const listing = await prisma.listing.create({
            data: {
                title,
                description,
                adData,
                price, // Ensure price is stored as string
                latitude,
                longitude,
                address,
                startingDate: startingDate ? new Date(startingDate) : null,
                endingDate: endingDate ? new Date(endingDate) : null,
                user: {connect: {id: userId}},
                mediaUrls: {
                    create: mediaUrls?.map((url) => ({url})) || [], // ✅ handles array of media URLs
                },
            },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        authorName: true,
                        username: true,
                        avatarUrl: true,
                        location: true,
                        latitude: true,
                        longitude: true,
                        description: true,
                        address: true,
                    }
                },
                mediaUrls: true
            }, // optional, shows user + media in response
        });

        // console.log('Listing created successfully:', listing);
        return res.status(201).json({
            message: 'Listing created successfully',
            listing,
        });
    } catch (error) {
        console.error('Error creating listing:', error);
        return res.status(500).json({
            message: 'Internal server error',
            error: error.message,
        });
    }
};

export const getHomePosts = async (req, res) => {
    const {latitude, longitude} = req.query;
    // console.log(latitude, longitude);

    try {
        const lat = parseFloat(latitude);
        const lng = parseFloat(longitude);

        // const listings = await prisma.$queryRaw`
        //     SELECT l.*,
        //            json_agg(DISTINCT m.*) FILTER (WHERE m.id IS NOT NULL) AS "mediaUrls", json_agg(DISTINCT lk.*) FILTER (WHERE lk.id IS NOT NULL) AS "likes", (
        //         6371 * acos(
        //                 cos(radians(${lat}))
        //                     * cos(radians(CAST(l."latitude" AS DOUBLE PRECISION)))
        //                     * cos(radians(CAST(l."longitude" AS DOUBLE PRECISION)) - radians(${lng}))
        //                     + sin(radians(${lat}))
        //                     * sin(radians(CAST(l."latitude" AS DOUBLE PRECISION)))
        //                )
        //         ) AS distance
        //     FROM "Listing" l
        //              LEFT JOIN "Media" m ON m."listingId" = l.id
        //              LEFT JOIN "Like" lk ON lk."listingId" = l.id
        //     WHERE l."latitude" IS NOT NULL
        //       AND l."longitude" IS NOT NULL
        //       AND l.status = 'Active'
        //     GROUP BY l.id
        //     ORDER BY distance ASC;
        // `;
        const listings = await prisma.$queryRaw`
            SELECT l.*,
                   json_agg(DISTINCT m.*) FILTER (WHERE m.id IS NOT NULL) AS "mediaUrls", json_agg(DISTINCT lk.*) FILTER (WHERE lk.id IS NOT NULL) AS "likes", (
                6371 * acos(
                        cos(radians(${lat}))
                            * cos(radians(CAST(l."latitude" AS DOUBLE PRECISION)))
                            * cos(radians(CAST(l."longitude" AS DOUBLE PRECISION)) - radians(${lng}))
                            + sin(radians(${lat}))
                            * sin(radians(CAST(l."latitude" AS DOUBLE PRECISION)))
                       )
                ) AS distance
            FROM "Listing" l
                     JOIN "User" u ON u.id = l."userId"
                     LEFT JOIN "Media" m ON m."listingId" = l.id
                     LEFT JOIN "Like" lk ON lk."listingId" = l.id
            WHERE l."latitude" IS NOT NULL
              AND l."longitude" IS NOT NULL
              AND l.status = 'Active'
              AND u."is_deleted" = false
            GROUP BY l.id
            ORDER BY distance ASC;
        `;


        return res.status(200).json({
            message: 'Listings fetched successfully',
            listings,
        });

    } catch (e) {
        console.error('Error fetching listings:', e);
        return res.status(500).json({
            message: 'Internal server error',
            error: e.message,
        });
    }
};

export const getPostById = async (req, res) => {
    const {postId} = req.query;

    try {
        const listing = await prisma.listing.findUnique({
            where: {
                id: postId,
            },
            include: {
                likes: true,
                user: {
                    select: {
                        id: true,
                        authorName: true,
                        username: true,
                        avatarUrl: true,

                    }
                },
                mediaUrls: true
            }
        });
        if (!listing) {
            return res.status(404).json({message: "Listing not found"});
        }
        return res.status(200).json({message: "Listing fetched successfully", listing});
    } catch (e) {
        console.error('Error fetching listing by ID:', e);
        return res.status(500).json({
            message: 'Internal server error',
            error: e.message,
        });
    }
}

export const deletePostById = async (req, res) => {
    try {
        const {postId} = req.body;
        // console.log(postId);
        const deletedListing = await prisma.listing.delete({
            where: {
                id: postId,
            },
        });
        // console.log(deletedListing);
        return res.status(200).json({message: "Listing deleted successfully", deletedListing});
    } catch (error) {
        return res.status(500).json({message: 'Internal server error', error: error.message});
    }
};

export const updateListingStatus = async (req, res) => {
    try {
        const {postId, status} = req.body;
        // console.log(postId, status);
        const validStatuses = ["Active", "Sold", "Expired"];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({message: "Invalid status value"});
        }

        const listing = await prisma.listing.findUnique({
            where: {
                id: postId,
            },
        });
        if (listing?.status === "Expired" || listing?.status === "Sold") {
            return res.status(404).json({message: "Either listing is already expired or sold"});
        }

        const updatedListing = await prisma.listing.update({
            where: {
                id: postId,
            },
            data: {
                status: "Sold",
            },
        });
        // console.log(updatedListing);
        return res.status(200).json({message: "Listing status updated successfully", updatedListing});
    } catch (e) {
        res.status(500).json({message: 'Internal server error', error: e.message});
    }
}