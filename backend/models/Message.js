const { json } = require('body-parser');
const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
        // recipient is NOT required if it's a group message
    },
    group: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Group'
    },
    content: {
        type: String,
        required: true // This will be encrypted
    },
    iv: {
        type: String, // Initialization vector for encryption
        required: true
    },
    isAnonymous: {
        type: Boolean,
        default: false
    },
    expiresAt: {
        type: Date // For self-destruct function
    },
    isRead: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Index to automatically delete documents after expiresAt
messageSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Message', messageSchema);
