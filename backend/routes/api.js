const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController'); // We need to create specific files if we separate them effectively
const messageController = require('../controllers/messageController');
const academicController = require('../controllers/academicController');
const testController = require('../controllers/testController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');

// Auth Routes
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);

// Message Routes
router.post('/messages', verifyToken, messageController.sendMessage);
router.get('/messages', verifyToken, messageController.getMessages);

// Academic Routes
router.post('/coursework', verifyToken, checkRole(['faculty', 'admin']), academicController.createCoursework);
router.get('/coursework', verifyToken, academicController.getCoursework);
router.post('/submit', verifyToken, checkRole(['student']), academicController.submitAssignment);
router.get('/submissions/my', verifyToken, checkRole(['student']), academicController.getStudentSubmissions);
router.get('/submissions/:assignmentId', verifyToken, checkRole(['faculty', 'admin']), academicController.getSubmissions);

// User Routes
const userController = require('../controllers/userController');
router.get('/users', verifyToken, userController.getUsers);
router.get('/users/search', verifyToken, userController.searchUsers);

// Group Routes
const groupController = require('../controllers/groupController');
router.post('/groups', verifyToken, checkRole(['faculty', 'admin']), groupController.createGroup);
router.get('/groups', verifyToken, groupController.getGroups);
router.get('/groups/:id', verifyToken, groupController.getGroupById);
router.put('/groups/:id/members', verifyToken, checkRole(['faculty', 'admin']), groupController.addMembers);
router.post('/groups/:id/messages', verifyToken, groupController.sendGroupMessage);
router.get('/groups/:id/messages', verifyToken, groupController.getGroupMessages);

// Virtual Class Routes
const virtualClassController = require('../controllers/virtualClassController');
router.post('/virtual-class/start', verifyToken, checkRole(['faculty', 'admin']), virtualClassController.startClass);
router.get('/virtual-class/active/:groupId', verifyToken, virtualClassController.getActiveClass);
router.put('/virtual-class/end/:id', verifyToken, checkRole(['faculty', 'admin']), virtualClassController.endClass);

// Test Routes
router.post('/tests', verifyToken, checkRole(['faculty', 'admin']), testController.createTest);
router.get('/tests', verifyToken, testController.getTests);
router.get('/tests/:id', verifyToken, testController.getTestById);
router.post('/tests/submit', verifyToken, checkRole(['student']), testController.submitTest);
router.get('/tests/results/:testId', verifyToken, checkRole(['faculty', 'admin']), testController.getResults);



module.exports = router;
