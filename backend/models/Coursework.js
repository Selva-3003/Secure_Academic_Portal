const mongoose = require('mongoose');

const courseworkSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['assignment', 'announcement', 'material'],
        required: true
    },
    deadline: {
        type: Date
    },
    fileAttachment: {
        type: String // Path to file
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Coursework', courseworkSchema);
