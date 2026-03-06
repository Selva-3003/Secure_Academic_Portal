const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
    assignmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Coursework',
        required: true
    },
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    fileLink: {
        type: String,
        required: true
    },
    submittedAt: {
        type: Date,
        default: Date.now
    },
    status: {
        type: String,
        enum: ['on-time', 'late'],
        default: 'on-time'
    },
    grade: {
        type: String
    },
    feedback: {
        type: String
    }
});

module.exports = mongoose.model('Submission', submissionSchema);
