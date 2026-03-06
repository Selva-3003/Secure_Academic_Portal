const mongoose = require('mongoose');

const virtualClassSchema = new mongoose.Schema({
    roomName: {
        type: String,
        required: true,
        unique: true
    },
    groupId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Group',
        required: true
    },
    facultyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    startTime: {
        type: Date,
        default: Date.now
    },
    endTime: {
        type: Date
    }
});

module.exports = mongoose.model('VirtualClass', virtualClassSchema);
