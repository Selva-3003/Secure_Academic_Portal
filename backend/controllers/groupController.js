const Group = require('../models/Group');
const Message = require('../models/Message');
const User = require('../models/User');
const { encrypt, decrypt } = require('../utils/encryption');

// Create a new group (Faculty only)
exports.createGroup = async (req, res) => {
    try {
        const { name, description, members } = req.body;
        const creatorId = req.user.id;

        const newGroup = new Group({
            name,
            description,
            creator: creatorId,
            members: members ? [...members, creatorId] : [creatorId] // Ensure creator is a member
        });

        await newGroup.save();
        res.status(201).json(newGroup);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating group' });
    }
};

// Get groups for the current user
exports.getGroups = async (req, res) => {
    try {
        const userId = req.user.id;
        const groups = await Group.find({ members: userId })
            .populate('creator', 'username')
            .sort({ createdAt: -1 });
        res.json(groups);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching groups' });
    }
};

// Get single group details
exports.getGroupById = async (req, res) => {
    try {
        const group = await Group.findById(req.params.id)
            .populate('members', 'username role email');

        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }
        res.json(group);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching group details' });
    }
};

// Add members to group
exports.addMembers = async (req, res) => {
    try {
        const { memberIds } = req.body;
        const group = await Group.findById(req.params.id);

        if (!group) return res.status(404).json({ message: 'Group not found' });

        // Verify ownership (only creator can add/remove for now)
        if (group.creator.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to manage this group' });
        }

        // Add unique members
        group.members = [...new Set([...group.members.map(m => m.toString()), ...memberIds])];
        await group.save();

        res.json(group);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error adding members' });
    }
};

// Send Group Message
exports.sendGroupMessage = async (req, res) => {
    try {
        const { content, isAnonymous } = req.body;
        const groupId = req.params.id;
        const senderId = req.user.id;

        // Verify membership
        const group = await Group.findById(groupId);
        if (!group || !group.members.includes(senderId)) {
            return res.status(403).json({ message: 'Not a member of this group' });
        }

        // Encrypt Content
        const encryptedData = encrypt(content);

        // We'll use the Message model but with a 'group' field.
        // NOTE: Standard Message model might need update or we use a separate collection.
        // To keep it simple, let's reuse Message model but we need to modify it or use a convention.
        // Actually, let's check Message.js again. It has sender/recipient. 
        // We should probably update Message schema to support 'groupId' optional field.

        // For now, let's assume we update Message schema. 
        // If we can't update schema easily without breaking things, we can use 'recipient' as groupId?
        // No, recipient expects ObjectId ref 'User'.
        // Let's update the Message Schema in the next step to support groupId.

        const newMessage = new Message({
            sender: senderId,
            group: groupId, // New field to be added
            content: encryptedData.content,
            iv: encryptedData.iv,
            isAnonymous: isAnonymous || false
        });

        await newMessage.save();
        res.status(201).json({ message: 'Group message sent' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error sending group message' });
    }
};

// Get Group Messages
exports.getGroupMessages = async (req, res) => {
    try {
        const groupId = req.params.id;
        const userId = req.user.id;

        // Verify membership
        const group = await Group.findById(groupId);
        if (!group || !group.members.includes(userId)) {
            return res.status(403).json({ message: 'Not a member' });
        }

        const messages = await Message.find({ group: groupId })
            .populate('sender', 'username role')
            .sort({ createdAt: 1 });

        const decryptedMessages = messages.map(msg => {
            try {
                const senderName = msg.isAnonymous && msg.sender._id.toString() !== userId
                    ? 'Anonymous'
                    : msg.sender.username;

                return {
                    id: msg._id,
                    sender: senderName,
                    senderId: msg.sender._id,
                    content: decrypt({ content: msg.content, iv: msg.iv }),
                    isAnonymous: msg.isAnonymous,
                    createdAt: msg.createdAt
                };
            } catch (err) {
                return {
                    id: msg._id,
                    content: '[Decryption Failed]',
                    error: true
                };
            }
        });

        res.json(decryptedMessages);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching group messages' });
    }
};
