import prisma from '../config/prisma.js';
import bcrypt from "bcrypt";

export const userData = async (req, res) => {
    try {
        const {email} = req.body;
        const user = await prisma.user.findUnique({
            where: {email},
            include: {
                listings: {
                    select: {
                        id: true,
                        title: true,
                        description: true,
                        mediaUrls: true,
                        adData: true,
                        price: true,
                        latitude: true,
                        longitude: true,
                        address: true,
                        startingDate: true,
                        endingDate: true,
                        status: true,
                        views: true,
                        likes: true,
                        user: {
                            select: {
                                id: true,
                                authorName: true,
                                avatarUrl: true,
                                location: true,
                                longitude: true,
                                latitude: true
                            }
                        },
                        userId: true,
                        createdAt: true,
                        updatedAt: true
                    }
                },
                likes: {
                    select: {
                        id: true,
                        listing: {
                            select: {
                                id: true,
                                title: true,
                                description: true,
                                price: true,
                                mediaUrls: true,
                                longitude: true,
                                latitude: true,
                                address: true,
                                likes: true,
                                user: {
                                    select: {
                                        id: true,
                                        authorName: true,
                                        avatarUrl: true,
                                    }
                                }
                            }
                        },

                    }
                },
                views: true,
                conversations: {
                    select: {
                        id: true,
                        participants: {
                            select: {id: true, authorName: true, avatarUrl: true, description: true, username: true,}
                        },
                        post: {select: {id: true, title: true, mediaUrls: true}}
                    }
                }
            },
        });
        if (!user) {
            return res.status(400).json({message: "User does not exist"});
        }
        const {password: _, ...userWithoutPassword} = user;
        return res.status(200).json({message: "Login successful", user: userWithoutPassword});
    } catch (error) {
        console.log("Error login user ", error);
        return res.status(500).json({message: "Internal server error", error});
    }
}

export const updateUser = async (req, res) => {
    try {
        const {authorName, username, description, location, latitude, longitude, address, email} = req.body;
        const user = await prisma.user.findUnique({
            where: {email: email},
        });
        if (!user) return res.status(404).json({error: "User not found"});
        const updatedUser = await prisma.user.update({
            where: {email},
            data: {
                ...(authorName && {authorName}),
                ...(username && {username}),
                ...(description && {description}),
                ...(location && {location}),
                ...(latitude && {latitude}),
                ...(longitude && {longitude}),
                ...(address && {address}),
            },

        });

        return res.status(200).json({
            message: "User updated successfully"
        })
    } catch (error) {
        console.log("Error updating user", error);
        return res.status(500).json({message: "Internal server error", error});
    }
};

export const updateAvatar = async (req, res) => {
    const {email, avatarUrl} = req.body;
    console.log(
        "Updated user",
        email,
        "Updated user avatar:",
        avatarUrl,
    );

    try {
        const user = await prisma.user.update({
            where: {email: email},
            data: {avatarUrl: avatarUrl === undefined ? undefined : avatarUrl},
        });

        res.status(200).json({message: "Profile pic updated", user});

    } catch (err) {
        console.log("Error updating profile pic", err);
        res.status(400).json({error: err.message});
    }
};

export const deleteUserById = async (req, res) => {
    try {
        const {userId} = req.body;
        console.log("Deleting user with ID:", userId);
        const user = await prisma.user.findUnique({
            where: {id: userId},
        });
        if (!user) return res.status(404).json({error: "User not found"});
        const deletedUser = await prisma.user.update({
            where: {id: userId},
            data: {is_deleted: true},
        });

        return res.status(200).json({message: "User deleted successfully"});
    } catch (e) {
        res.status(400).json({error: e.message});
    }
}