import prisma from "../config/prisma.js";
import bcrypt from "bcrypt";

export const createUser = async (req, res) => {
    try {
        const {email, password, name} = req.body;
        if (!email || !password || !name) {
            return res.status(400).json({message: "All fields are required"});
        }
        const existingUser = await prisma.user.findUnique({
            where: {email}
        });
        if (existingUser) {
            return res.status(400).json({message: "User already exists"});
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: {
                authorName: name,
                email,
                password: hashedPassword,
            }
        });

        const {password: _, ...userWithoutPassword} = user;
        console.log(userWithoutPassword);
        return res.status(200).json({message: "Successfully registered", user: userWithoutPassword});
    } catch (error) {
        console.error("Error creating user:", error);
        return res.status(500).json({message: "Internal server error", error});
    }
};
