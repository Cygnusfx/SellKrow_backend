import prisma from "../config/prisma.js";
import bcrypt from "bcrypt";

export const changePassword = async (req, res) => {
    try {
        const {email, currentPassword, newPassword} = req.body;
        console.log(newPassword);
        if (!email || !currentPassword || !newPassword) {
            return res.status(400).json({message: "All fields are required"});
        }
        const existingUser = await prisma.user.findUnique({
            where: {email},
        });
        if (!existingUser) return res.status(404).json({error: "User not found"});
        const isPasswordValid = await bcrypt.compare(currentPassword, existingUser.password);
        if (!isPasswordValid) {
            return res.status(400).json({message: "Invalid credentials"});
        }
        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        const updatedUser = await prisma.user.update({
            where: {email},
            data: {password: hashedNewPassword},
        });
        const {password: _, ...userWithoutPassword} = updatedUser;
        // console.log(userWithoutPassword);
        return res.status(200).json({message: "Password changed successfully"});
    } catch (e) {
        res.status(500).json({message: "Internal server error", error: e});
    }
};