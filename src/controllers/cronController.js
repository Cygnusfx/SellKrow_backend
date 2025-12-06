import prisma from "../config/prisma.js";

export const expireListings = async (req, res) => {
    try {
        // Validate secret (security)
        const auth = req.headers.authorization;
        if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
            return res.status(401).json({error: "Unauthorized"});
        }

        const now = new Date();

        // Update all expired listings
        const result = await prisma.listing.updateMany({
            where: {
                endingDate: {lte: now},
                status: "Active",
            },
            data: {
                status: "Expired",
            },
        });
        res.json({
            success: true,
            message: "Expired listings updated",
            updatedCount: result.count,
        });

    } catch (err) {
        console.error("Cron error:", err);
        res.status(500).json({error: "Server error"});
    }

}