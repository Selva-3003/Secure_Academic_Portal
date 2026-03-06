const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcrypt'); // Using bcrypt as per package.json
const User = require('./models/User');
const Group = require('./models/Group');

// Load env vars
dotenv.config();

console.log('Starting Seed Script...');

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/secure-academic-portal', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
    .then(async () => {
        console.log('MongoDB Connected');

        try {
            // Clear existing data (optional, be careful)
            // await User.deleteMany({}); 
            // We will only delete the test users we are about to create to avoid duplicates
            const testUsernames = ['Dr.Smith', 'Prof.Jones', 'Alice', 'Bob', 'Charlie', 'David', 'Eva'];
            await User.deleteMany({ username: { $in: testUsernames } });
            await Group.deleteMany({ name: { $in: ['CS101 - Algorithms', 'Physics 202', 'Campus Events'] } });

            console.log('Cleaned up old test data');

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('password123', salt);

            // 1. Create Faculty
            const faculty1 = await User.create({
                username: 'Dr.Smith',
                email: 'smith@univ.edu',
                password: hashedPassword,
                role: 'faculty',
                trustScore: 100
            });

            const faculty2 = await User.create({
                username: 'Prof.Jones',
                email: 'jones@univ.edu',
                password: hashedPassword,
                role: 'faculty',
                trustScore: 100
            });

            // 2. Create Students
            const studentsData = [
                { username: 'Alice', email: 'alice@student.edu', password: hashedPassword, role: 'student' },
                { username: 'Bob', email: 'bob@student.edu', password: hashedPassword, role: 'student' },
                { username: 'Charlie', email: 'charlie@student.edu', password: hashedPassword, role: 'student' },
                { username: 'David', email: 'david@student.edu', password: hashedPassword, role: 'student' },
                { username: 'Eva', email: 'eva@student.edu', password: hashedPassword, role: 'student' }
            ];
            const students = await User.insertMany(studentsData);

            console.log('✅ Users Created');

            // 3. Create Groups
            await Group.create({
                name: 'CS101 - Algorithms',
                description: 'Discussion for Intro to Algorithms',
                creator: faculty1._id,
                members: [faculty1._id, students[0]._id, students[1]._id] // Alice, Bob
            });

            await Group.create({
                name: 'Physics 202',
                description: 'Advanced Physics Group',
                creator: faculty2._id,
                members: [faculty2._id, students[2]._id, students[3]._id] // Charlie, David
            });

            await Group.create({
                name: 'Campus Events',
                description: 'General discussion for campus activities',
                creator: faculty1._id,
                members: [faculty1._id, ...students.map(s => s._id)] // All students
            });

            console.log('✅ Groups Created');
            process.exit(0);

        } catch (err) {
            console.error('Seeding Error:', err);
            process.exit(1);
        }
    })
    .catch(err => {
        console.error('DB Connection Error:', err);
        process.exit(1);
    });
