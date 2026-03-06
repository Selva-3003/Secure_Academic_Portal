const User = require('../models/User');

// Get all users (for contact list)
exports.getUsers = async (req, res) => {
    try {
        const currentUserId = req.user.id;

        // Fetch all users except self
        // Project only necessary fields for security
        const users = await User.find({ _id: { $ne: currentUserId } })
            .select('username role email trustScore')
            .sort({ username: 1 });

        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching users' });
    }
};

// Search users
exports.searchUsers = async (req, res) => {
    try {
        const { query } = req.query;
        if (!query) return res.json([]);

        const users = await User.find({
            username: { $regex: query, $options: 'i' }
        }).select('username role email');

        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error searching users' });
    }
};
