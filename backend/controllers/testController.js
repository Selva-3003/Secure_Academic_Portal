const Test = require('../models/Test');
const TestResult = require('../models/TestResult');

// Create a Test (Faculty)
exports.createTest = async (req, res) => {
    try {
        const { title, description, questions, durationMinutes } = req.body;
        const test = new Test({
            title,
            description,
            questions, // Array of { questionText, options: [], correctOptionIndex }
            durationMinutes,
            createdBy: req.user.id
        });
        await test.save();
        res.status(201).json({ message: 'Test created successfully', test });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating test' });
    }
};

// Get All Active Tests (Students)
exports.getTests = async (req, res) => {
    try {
        const tests = await Test.find({ isActive: true }).select('-questions.correctOptionIndex'); // Hide answers
        res.json(tests);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching tests' });
    }
};

// Get Specific Test Details (for taking test)
exports.getTestById = async (req, res) => {
    try {
        const test = await Test.findById(req.params.id).select('-questions.correctOptionIndex');
        if (!test) return res.status(404).json({ message: 'Test not found' });
        res.json(test);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching test' });
    }
};

// Submit Test (Student)
exports.submitTest = async (req, res) => {
    try {
        const { testId, answers } = req.body; // answers: [selectedOptionIndex, selectedOptionIndex...]
        const studentId = req.user.id;

        const test = await Test.findById(testId);
        if (!test) return res.status(404).json({ message: 'Test not found' });

        let score = 0;
        test.questions.forEach((q, index) => {
            if (answers[index] === q.correctOptionIndex) {
                score++;
            }
        });

        const result = new TestResult({
            testId,
            studentId,
            score,
            totalQuestions: test.questions.length
        });
        await result.save();

        res.json({ message: 'Test submitted', score, total: test.questions.length });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error submitting test' });
    }
};

// Get Results (Faculty)
exports.getResults = async (req, res) => {
    try {
        const { testId } = req.params;
        const results = await TestResult.find({ testId }).populate('studentId', 'username');
        res.json(results);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching results' });
    }
};
