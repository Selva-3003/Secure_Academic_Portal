const VirtualClass = require('../models/VirtualClass');
const Group = require('../models/Group');

exports.startClass = async (req, res) => {
    try {
        const { groupId } = req.body;
        const facultyId = req.user.id;

        // Verify group exists and user is a member/faculty
        const group = await Group.findById(groupId);
        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        // Generate a descriptive but unique room name
        const roomName = `SecurePortal-${group.name.replace(/\s+/g, '-')}-${Date.now()}`;

        // Deactivate any existing active class for this group
        await VirtualClass.updateMany({ groupId, isActive: true }, { isActive: false, endTime: Date.now() });

        const newClass = new VirtualClass({
            roomName,
            groupId,
            facultyId,
            isActive: true
        });

        await newClass.save();
        res.status(201).json(newClass);
    } catch (error) {
        console.error('Error starting class:', error);
        res.status(500).json({ message: 'Server error starting class' });
    }
};

exports.getActiveClass = async (req, res) => {
    try {
        const { groupId } = req.params;
        const activeClass = await VirtualClass.findOne({ groupId, isActive: true })
            .populate('facultyId', 'username');

        if (!activeClass) {
            return res.status(404).json({ message: 'No active class found' });
        }

        res.json(activeClass);
    } catch (error) {
        console.error('Error getting active class:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.endClass = async (req, res) => {
    try {
        const { id } = req.params;
        const updatedClass = await VirtualClass.findByIdAndUpdate(
            id,
            { isActive: false, endTime: Date.now() },
            { new: true }
        );
        res.json(updatedClass);
    } catch (error) {
        console.error('Error ending class:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
