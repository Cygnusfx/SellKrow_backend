import prisma from "../config/prisma.js";
import bcrypt from "bcrypt";

export const loginUser = async (req, res) => {
    try {
        const {email, password} = req.body;
        if (!email || !password) {
            return res.status(400).json({message: "All fields are required"});
        }
        const existingUser = await prisma.user.findUnique({
            where: {email},
            include: {listings: true, likes: true, views: true},
        });
        if (!existingUser) {
            return res.status(400).json({message: "User does not exist"});
        }

        const isPasswordValid = await bcrypt.compare(password, existingUser.password);
        if (!isPasswordValid) {
            return res.status(400).json({message: "Invalid credentials"});
        }
        if (existingUser?.is_deleted) {
            return res.status(400).json({message: "User already deleted", deleted: true});
        }
        const {password: _, ...userWithoutPassword} = existingUser;
        // console.log(userWithoutPassword);
        return res.status(200).json({message: "Login successful"});

    } catch (error) {
        console.log("Error login user ", error);
        return res.status(500).json({message: "Internal server error", error});
    }
}