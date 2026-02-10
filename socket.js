import {app} from './app.js';
import prisma from './src/config/prisma.js';

import http from "http";
import {Server} from "socket.io";

const server = http.createServer(app);
const io = new Server(server, {cors: {origin: '*'}});


export const createConversation = async (user1, user2, postId, socket) => {
    try {

        if (!user1 || !user2) {
            socket.emit('id_required_error', {error: "Both user IDs required"});
        }

        // 1. Check if any conversation exists between these 2 users
        const existing = await prisma.conversation.findFirst({
            where: {
                listingId: postId,  // <-- ADD THIS
                participants: {
                    some: {id: user1},
                },
                AND: {
                    participants: {
                        some: {id: user2},
                    },
                },
            },
            include: {
                participants: true,
                post: true
            },
        });

        if (existing) {
            socket.emit('convo_created', {conversation: existing});
            return;
        }

        // 2. Create a new one if it does NOT exist
        const conversation = await prisma.conversation.create({
            data: {
                participants: {
                    connect: [{id: user1}, {id: user2}],
                }, post: {
                    connect: {id: postId},
                },
            },
            include: {participants: true, post: true},
        });
        // console.log(conversation);
        socket.emit('convo_created', {conversation});
    } catch (err) {
        console.error(err);
        socket.emit('internal_error', {error: err.message});
    }
}

let onlineUsers = {};
io.on('connection', (socket) => {
    const userId = socket.handshake.auth?.user;
    // console.log('connected', userId);
    const senderId = socket.handshake.auth?.user?.senderId;
    const receiverId = socket.handshake.auth?.user?.receiverId;
    const postId = socket.handshake.auth?.user?.postId;
    onlineUsers[senderId] = socket.id;

    // track socket by user id (simple map) for direct messaging
    socket.join(`user:${userId}`);

    createConversation(senderId, receiverId, postId, socket);
    // join conversation rooms (optional: fetch and join recent convos)
    // you can ask client to emit 'join_conversation' when opening DM

    socket.on('join_conversation', (conversationId) => {
        socket.join(`conversation:${conversationId}`);
    });

    socket.on('leave_conversation', (conversationId) => {
        socket.leave(`conversation:${conversationId}`);
    });

    socket.on('delete_message', async (payload) => {
        try {
            const {messageId} = payload;
            // console.log(messageId);

            const message = await prisma.message.findUnique({
                where: {id: messageId},
            });
            if (!message) socket?.emit('message_notFound', {error: "Message not found"});


            const deletedMessage = await prisma.message.delete({
                where: {id: messageId}
            });
            // console.log(deletedMessage);

            const new_conversation = await prisma.conversation.findUnique({
                where: {id: deletedMessage?.conversationId},
                include: {
                    participants: {
                        select: {id: true, authorName: true},
                    },
                },
            });

            // 4. Notify all users EXCEPT the sender
            new_conversation.participants.forEach((p) => {
                if (p.id !== senderId) {
                    io.to(onlineUsers[p.id]).emit("deleted_text_notification", {
                        // conversationId,
                        messagePreview: message.text,
                        from: senderId,
                        status: 'deleted',
                        timestamp: new Date(),
                        name: p.authorName,
                        messageId: message.id,
                    });
                }
            });

        } catch (err) {
            console.error('error deleting message', err);
        }
    })


    // client sends message object { conversationId, text, tempId? }
    socket.on("send_message", async (payload) => {
        try {
            const {conversationId, text} = payload;

            // 1. Save message in DB
            const message = await prisma.message.create({
                data: {
                    conversationId,
                    senderId: senderId,
                    text,
                },
                include: {
                    sender: true,
                },
            });


            // 3. Get all participants of this conversation
            const conversation = await prisma.conversation.findUnique({
                where: {id: conversationId},
                include: {
                    participants: {
                        select: {id: true, authorName: true},
                    },
                },
            });

            // 4. Notify all users EXCEPT the sender
            conversation.participants.forEach((p) => {
                if (p.id !== senderId) {
                    io.to(onlineUsers[p.id]).emit("dm_notification", {
                        conversationId,
                        messagePreview: message.text,
                        from: senderId,
                        status: 'received',
                        timestamp: new Date(),
                        name: p.authorName,
                        messageId: message.id,
                    });
                }
            });

            socket.emit('message_sent', {message: message, status: 'sent', timestamp: new Date(), id: message.id});

            // 5. Acknowledge sender
            // if (ack) ack({ok: true, message});
        } catch (err) {
            console.error("send_message error:", err);
            // if (ack) ack({ok: false, error: err.message});
        }
    });


    socket.on('disconnect', () => { /* handle cleanup */
        console.log('disconnected');
    });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server + Socket.IO running on port ${PORT}`);
});