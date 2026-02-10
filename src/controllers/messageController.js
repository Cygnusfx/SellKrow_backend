import prisma from "../config/prisma.js";

export const deleteMessageById = async (req, res) => {
    try {
        const {messageId} = req.body;
        const deletedMessage = await prisma.message.delete({
            where: {id: messageId}
        });
        // console.log(deletedMessage);
        res.status(200).json({message: "Message deleted successfully", deletedMessage});
    } catch (err) {
        res.status(500).json({error: "Failed to delete message", details: err.message});
    }
}