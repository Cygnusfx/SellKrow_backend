import prisma from "../config/prisma.js";
import error from "jsonwebtoken/lib/JsonWebTokenError.js";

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

export const deleteConversation = async (req, res) => {
    try {
        const {conversationId} = req.body;

        if (!conversationId) {
            return res.status(400).json({message: "Conversation ID required"});
        }
        const conversation = await prisma.conversation.findFirst({
            where: {id: conversationId},
        })
        if (!conversation) {
            return res.status(404).json({message: "Conversation not found"});
        }
        const deletedConversation = await prisma.conversation.delete({
            where: {id: conversationId},
        })
        // console.log(deletedConversation)
        res.status(200).json({message: "Conversation deleted", conversation: deletedConversation});
    } catch (e) {
        res.status(500).json({message: error.message});
    }
}

// export const getChats = async (req, res) => {
//     try {
//         const {conversationId, cursor, limit = 20} = req.query;
//
//         if (!conversationId) {
//             return res.status(400).json({message: "Conversation ID required"});
//         }
//
//         const take = Number(limit);
//
//         let messages;
//
//         if (cursor) {
//             // Load older messages
//             messages = await prisma.message.findMany({
//                 where: {conversationId},
//                 take,
//                 skip: 1,                   // skip the cursor message itself
//                 cursor: {id: cursor},
//                 orderBy: {createdAt: "asc"},
//             });
//         } else {
//             // First load
//             messages = await prisma.message.findMany({
//                 where: {conversationId},
//                 take,
//                 orderBy: {createdAt: "asc"},
//             });
//         }
//
//         res.status(200).json({
//             messages,
//             nextCursor: messages.length ? messages[messages.length - 1].id : null
//         });
//
//     } catch (error) {
//         console.log(error);
//         res.status(500).json({message: error.message});
//     }
// };
