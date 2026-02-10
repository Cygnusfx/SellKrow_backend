import prisma from "../config/prisma.js";

export const likePost = async (req, res) => {
    try {
        const {userId, postId} = req.body;

        const existingLike = await prisma.like.findUnique({
            where: {
                userId_listingId: {
                    userId: userId,
                    listingId: postId,
                },
            },
        });

        if (existingLike) {
            await prisma.like.delete({
                where: {
                    id: existingLike.id,
                },
            });
            // console.log("Post unliked:", {userId, postId});
            return res.status(200).json({
                message: "Post unliked successfully",
                liked: false,
            });
        } else {
            await prisma.like.create({
                data: {
                    userId,
                    listingId: postId,
                },
            });
            // console.log("Post liked:", {userId, postId});
            return res.status(200).json({
                message: "Post liked successfully",
                liked: true,
            });
        }
    } catch (err) {
        console.error("Like toggle error:", err);
        res.status(500).json({error: "Something went wrong"});
    }
};
