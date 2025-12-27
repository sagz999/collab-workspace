const express = require('express');
const router = express.Router();
const jobController = require('../controllers/job.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { jobLimiter } = require('../middlewares/rateLimit.middleware');

router.use(authenticate);

router.get('/', jobController.listJobs);
router.post('/', jobLimiter, jobController.submitJob);
router.get('/:jobId', jobController.getJob);
router.delete('/:jobId', jobController.cancelJob);

module.exports = router;