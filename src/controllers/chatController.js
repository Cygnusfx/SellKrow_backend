import prisma from "../config/prisma.js";

export const getChats = async (req, res) => {
    try {
        const {conversationId} = req.query;

        if (!conversationId) {
            return res.status(400).json({message: "Conversation ID required"});
        }
        const chats = await prisma.conversation.findMany({
            where: {id: conversationId},
            orderBy: {createdAt: 'asc'},
            include: {messages: true}
        })
        // console.log("Fetched chats for conversation:", chats);
        res.status(200).json(chats);
    } catch (error) {
        console.log(error);
        res.status(500).json({message: error.message});
    }
}