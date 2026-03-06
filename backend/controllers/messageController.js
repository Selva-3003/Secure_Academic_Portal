const Message = require('../models/Message');
const User = require('../models/User');
const { encrypt, decrypt } = require('../utils/encryption');
const AuditLog = require('../models/AuditLog');

// Send a secure message
exports.sendMessage = async (req, res) => {
    try {
        const { recipientId, recipientUsername, content, isAnonymous, selfDestructInMinutes } = req.body;
        const senderId = req.user.id;

        // Lookup Recipient
        let finalRecipientId = recipientId;
        if (!finalRecipientId && recipientUsername) {
            const recipientUser = await User.findOne({ username: recipientUsername });
            if (!recipientUser) {
                return res.status(404).json({ message: 'Recipient not found' });
            }
            finalRecipientId = recipientUser._id;
        }

        if (!finalRecipientId) {
            return res.status(400).json({ message: 'Recipient is required' });
        }

        // Miscommunication Detection (Simple Rule-based)
        const ambiguousWords = ['maybe', 'i think', 'sort of', 'not sure'];
        for (let word of ambiguousWords) {
            if (content.toLowerCase().includes(word)) {
                return res.status(200).json({
                    warning: true,
                    message: "Wait! Your message seems ambiguous. Are you sure you want to send it?"
                });
            }
        }

        // Plagiarism Check (Very Basic Simulation for Chat)
        // In a real scenario, compare with recent messages or database

        // Encrypt Content
        const encryptedData = encrypt(content);

        // Calculate Expiry
        let expiresAt = null;
        if (selfDestructInMinutes) {
            expiresAt = new Date(Date.now() + selfDestructInMinutes * 60000);
        }

        const newMessage = new Message({
            sender: senderId,
            recipient: recipientId,
            content: encryptedData.content,
            iv: encryptedData.iv,
            isAnonymous: isAnonymous || false,
            expiresAt: expiresAt
        });

        await newMessage.save();

        res.status(201).json({ message: 'Message sent securely' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error sending message' });
    }
};

// Get Messages for a User
exports.getMessages = async (req, res) => {
    try {
        const userId = req.user.id;

        // Find messages where user is recipient or sender
        // We only show non-expired messages (though Mongo TTL should handle actual deletion)
        const messages = await Message.find({
            $or: [{ recipient: userId }, { sender: userId }],
            $or: [{ expiresAt: { $exists: false } }, { expiresAt: { $gt: new Date() } }]
        }).populate('sender', 'username role')
            .populate('recipient', 'username');

        const decryptedMessages = messages.map(msg => {
            try {
                // Determine if we should show sender name
                const senderName = msg.isAnonymous && msg.sender._id.toString() !== userId
                    ? 'Anonymous'
                    : msg.sender.username;

                return {
                    id: msg._id,
                    sender: senderName,
                    recipient: msg.recipient.username,
                    content: decrypt({ content: msg.content, iv: msg.iv }),
                    isAnonymous: msg.isAnonymous,
                    createdAt: msg.createdAt,
                    expiresAt: msg.expiresAt
                };
            } catch (err) {
                return {
                    id: msg._id,
                    content: '[Decryption Failed or Key Rotated]',
                    error: true
                };
            }
        });

        res.json(decryptedMessages);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching messages' });
    }
};
