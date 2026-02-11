import prisma from "../config/prisma.js";

export const getMapListings = async (req, res) => {
    try {
        const {lat, lng, search = ""} = req.query;

        if (!lat || !lng) {
            return res.status(400).json({message: "Latitude and Longitude required"});
        }

        // const listings = await prisma.$queryRaw`
        //     SELECT l.*,
        //            json_agg(DISTINCT m.*) FILTER (WHERE m.id IS NOT NULL) AS "mediaUrls", json_agg(DISTINCT lk.*) FILTER (WHERE lk.id IS NOT NULL) AS "likes", (
        //         6371 * acos(
        //                 cos(radians(${lat}::double precision))
        //                     * cos(radians(l."latitude"::double precision))
        //                     * cos(radians(l."longitude"::double precision) - radians(${lng}::double precision))
        //                     + sin(radians(${lat}::double precision))
        //                     * sin(radians(l."latitude"::double precision))
        //                )
        //         ) AS distance
        //     FROM "Listing" l
        //              LEFT JOIN "Media" m ON m."listingId" = l.id
        //              LEFT JOIN "Like" lk ON lk."listingId" = l.id
        //     WHERE l."latitude" IS NOT NULL
        //       AND l."longitude" IS NOT NULL
        //       AND (
        //         ${search === "" ? true : false}
        //             OR l."adData" ->> 'category' ILIKE ${'%' + search + '%'}
        //             OR l."adData" ->> 'subcategory' ILIKE ${'%' + search + '%'}
        //             OR l.title ILIKE ${'%' + search + '%'}
        //         )
        //     GROUP BY l.id
        //     ORDER BY distance ASC;
        // `;
        const listings = await prisma.$queryRaw`
            SELECT l.*,
                   json_agg(DISTINCT m.*) FILTER (WHERE m.id IS NOT NULL) AS "mediaUrls", json_agg(DISTINCT lk.*) FILTER (WHERE lk.id IS NOT NULL) AS "likes", (
                6371 * acos(
                        cos(radians(${lat}::double precision))
                            * cos(radians(l."latitude"::double precision))
                            * cos(radians(l."longitude"::double precision) - radians(${lng}::double precision))
                            + sin(radians(${lat}::double precision))
                            * sin(radians(l."latitude"::double precision))
                       )
                ) AS distance
            FROM "Listing" l
                     JOIN "User" u ON u.id = l."userId" -- ✅ ADD
                     LEFT JOIN "Media" m ON m."listingId" = l.id
                     LEFT JOIN "Like" lk ON lk."listingId" = l.id
            WHERE l."latitude" IS NOT NULL
              AND l."longitude" IS NOT NULL
              AND l."status" = 'Active'
              AND u."is_deleted" = false
              AND (${search === "" ? true : false}
                OR l."adData" ->> 'category' ILIKE ${'%' + search + '%'}
                OR l."adData" ->> 'subcategory' ILIKE ${'%' + search + '%'}
                OR l.title ILIKE ${'%' + search + '%'}
                )
            GROUP BY l.id
            ORDER BY distance ASC;
        `;

        res.status(200).json({
            success: true,
            count: listings.length,
            listings
        });

    } catch (error) {
        console.error("Map Listings Error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch listings",
            error: error.message
        });
    }
};

export const getMapBasedListings = async (req, res) => {
    try {
        const {lat, lng, search = ""} = req.query;

        // CASE 1: Search only (no lat, lng)
        if ((!lat || !lng) && search) {
            // const listings = await prisma.$queryRaw`
            //     SELECT l.*,
            //            json_agg(DISTINCT m.*) FILTER (WHERE m.id IS NOT NULL) AS "mediaUrls", json_agg(DISTINCT lk.*) FILTER (WHERE lk.id IS NOT NULL) AS "likes"
            //     FROM "Listing" l
            //              LEFT JOIN "Media" m ON m."listingId" = l.id
            //              LEFT JOIN "Like" lk ON lk."listingId" = l.id
            //     WHERE l."adData" ->> 'category' ILIKE ${'%' + search + '%'}
            //        OR l."adData" ->> 'subcategory' ILIKE ${'%' + search + '%'}
            //        OR l.title ILIKE ${'%' + search + '%'}
            //     GROUP BY l.id;
            // `;
            const listings = await prisma.$queryRaw`
                SELECT l.*,
                       json_agg(DISTINCT m.*) FILTER (WHERE m.id IS NOT NULL) AS "mediaUrls", json_agg(DISTINCT lk.*) FILTER (WHERE lk.id IS NOT NULL) AS "likes"
                FROM "Listing" l
                         JOIN "User" u ON u.id = l."userId" -- ✅ ADD
                         LEFT JOIN "Media" m ON m."listingId" = l.id
                         LEFT JOIN "Like" lk ON lk."listingId" = l.id
                WHERE u."is_deleted" = false -- ✅ ADD
                  AND l."status" = 'Active'
                  AND (
                    l."adData" ->> 'category' ILIKE ${'%' + search + '%'}
                        OR l."adData" ->> 'subcategory' ILIKE ${'%' + search + '%'}
                        OR l.title ILIKE ${'%' + search + '%'}
                    )
                GROUP BY l.id;
            `;

            return res.status(200).json({
                success: true,
                count: listings.length,
                listings,
            });
        }

        // CASE 2 & 3: lat/lng present (with or without search)
        if (!lat || !lng) {
            return res.status(400).json({
                message: "Latitude and Longitude required if no search query is provided",
            });
        }

        // const listings = await prisma.$queryRaw`
        //     SELECT l.*,
        //            json_agg(DISTINCT m.*) FILTER (WHERE m.id IS NOT NULL) AS "mediaUrls", json_agg(DISTINCT lk.*) FILTER (WHERE lk.id IS NOT NULL) AS "likes", (
        //         6371 * acos(
        //                 cos(radians(${lat}::double precision))
        //                     * cos(radians(l."latitude"::double precision))
        //                     * cos(radians(l."longitude"::double precision) - radians(${lng}::double precision))
        //                     + sin(radians(${lat}::double precision))
        //                     * sin(radians(l."latitude"::double precision))
        //                )
        //         ) AS distance
        //     FROM "Listing" l
        //              LEFT JOIN "Media" m ON m."listingId" = l.id
        //              LEFT JOIN "Like" lk ON lk."listingId" = l.id
        //     WHERE l."latitude" IS NOT NULL
        //       AND l."longitude" IS NOT NULL
        //       AND (
        //         ${search === "" ? true : false}
        //             OR l."adData" ->> 'category' ILIKE ${'%' + search + '%'}
        //             OR l."adData" ->> 'subcategory' ILIKE ${'%' + search + '%'}
        //             OR l.title ILIKE ${'%' + search + '%'}
        //         )
        //     GROUP BY l.id
        //     ORDER BY distance ASC;
        // `;
        const listings = await prisma.$queryRaw`
            SELECT l.*,
                   json_agg(DISTINCT m.*) FILTER (WHERE m.id IS NOT NULL) AS "mediaUrls", json_agg(DISTINCT lk.*) FILTER (WHERE lk.id IS NOT NULL) AS "likes", (
                6371 * acos(
                        cos(radians(${lat}::double precision))
                            * cos(radians(l."latitude"::double precision))
                            * cos(radians(l."longitude"::double precision) - radians(${lng}::double precision))
                            + sin(radians(${lat}::double precision))
                            * sin(radians(l."latitude"::double precision))
                       )
                ) AS distance
            FROM "Listing" l
                     JOIN "User" u ON u.id = l."userId" -- ✅ ADD
                     LEFT JOIN "Media" m ON m."listingId" = l.id
                     LEFT JOIN "Like" lk ON lk."listingId" = l.id
            WHERE l."latitude" IS NOT NULL
              AND l."longitude" IS NOT NULL
              AND l."status" = 'Active'
              AND u."is_deleted" = false -- ✅ ADD
              AND (
                ${search === "" ? true : false}
                    OR l."adData" ->> 'category' ILIKE ${'%' + search + '%'}
                    OR l."adData" ->> 'subcategory' ILIKE ${'%' + search + '%'}
                    OR l.title ILIKE ${'%' + search + '%'}
                )
            GROUP BY l.id
            ORDER BY distance ASC;
        `;

        res.status(200).json({
            success: true,
            count: listings.length,
            listings,
        });

    } catch (error) {
        console.error("Map Listings Error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch listings",
            error: error.message,
        });
    }
};



