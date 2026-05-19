const express = require('express');
const router = express.Router();
const { uploadResume, getResume, getUserResumes, deleteResume, reAnalyze } = require('../controllers/resumeController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.post('/upload', upload.single('resume'), uploadResume);
router.get('/', getUserResumes);
router.get('/:id', getResume);
router.put('/:id/analyze', reAnalyze);
router.delete('/:id', deleteResume);

module.exports = router;
