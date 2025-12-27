const express = require('express');
const router = express.Router();
const academicController = require('../controllers/academicController');

// Subjects & Mapping
router.get('/subjects', academicController.getSubjects);
router.post('/subjects', academicController.addSubject);
router.put('/subjects/:id', academicController.updateSubject);
router.get('/mapping', academicController.getMappings);
router.post('/mapping', academicController.addMapping);

// Timetable
router.get('/timetable', academicController.getTimetable);
router.put('/timetable/:id/approve', academicController.approveTimetable);

// Exams
router.get('/exams', academicController.getExams);
router.post('/exams', academicController.addExam);

// Calendar
router.get('/calendar', academicController.getCalendar);
router.post('/calendar', academicController.addCalendarEvent);

// Faculty Assignment
router.get('/faculty-assignment', academicController.getFacultyAssignments);
router.post('/faculty-assignment', academicController.assignSubjectToFaculty);
router.delete('/faculty-assignment/:id', academicController.deleteFacultyAssignment);

module.exports = router;

