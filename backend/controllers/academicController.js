const Coursework = require('../models/Coursework');
const Submission = require('../models/Submission');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

// Create Assignment/Announcement (Faculty/Admin only)
exports.createCoursework = async (req, res) => {
    try {
        const { title, description, type, deadline } = req.body;

        const newCoursework = new Coursework({
            title,
            description,
            type, // assignment, announcement
            deadline: deadline ? new Date(deadline) : null,
            createdBy: req.user.id
        });

        await newCoursework.save();
        res.status(201).json({ message: 'Coursework created successfully', coursework: newCoursework });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating coursework' });
    }
};

// Get All Coursework
exports.getCoursework = async (req, res) => {
    try {
        const coursework = await Coursework.find().sort({ createdAt: -1 }).populate('createdBy', 'username');
        res.json(coursework);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching coursework' });
    }
};

// Submit Assignment (Student only)
exports.submitAssignment = async (req, res) => {
    try {
        const { assignmentId, fileLink } = req.body;
        const studentId = req.user.id;

        // Check if assignment exists
        const assignment = await Coursework.findById(assignmentId);
        if (!assignment) {
            return res.status(404).json({ message: 'Assignment not found' });
        }

        // Check deadline
        const now = new Date();
        const isLate = assignment.deadline && now > assignment.deadline;
        const status = isLate ? 'late' : 'on-time';

        // Update Trust Score
        let scoreChange = 0;
        if (!isLate) {
            scoreChange = 2; // +2 for on-time
        } else {
            scoreChange = -1; // -1 for late
        }

        // Save Submission
        const newSubmission = new Submission({
            assignmentId,
            studentId,
            fileLink, // In real app, this is path from multer upload
            status,
            submittedAt: now
        });
        await newSubmission.save();

        // Update User Trust Score
        await User.findByIdAndUpdate(studentId, {
            $inc: { trustScore: scoreChange }
        });

        // Audit Log for Watermarking Simulation
        await AuditLog.create({
            userId: studentId,
            action: 'FILE_SUBMISSION',
            details: `Watermarked file submitted for ${assignment.title}. ID: ${studentId}-${now.getTime()}`,
            ipAddress: req.ip
        });

        res.status(201).json({
            message: 'Assignment submitted successfully',
            trustScoreChange: scoreChange
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error submitting assignment' });
    }
};

// View Submissions (Faculty only)
exports.getSubmissions = async (req, res) => {
    try {
        const { assignmentId } = req.params;
        const submissions = await Submission.find({ assignmentId })
            .populate('studentId', 'username trustScore')
            .sort({ submittedAt: 1 });

        res.json(submissions);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching submissions' });
    }
};

// Get All Submissions for logged-in Student
exports.getStudentSubmissions = async (req, res) => {
    try {
        const submissions = await Submission.find({ studentId: req.user.id });
        res.json(submissions);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching your submissions' });
    }
};
