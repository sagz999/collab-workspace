const { v4: uuidv4 } = require('uuid');
const jobRepository = require('../../domain/repositories/job.repository');
const { enqueueJob } = require('../../infrastructure/messaging/publisher');

exports.listJobs = async (req, res, next) => {
  try {
    // Implementation would query jobs for user
    res.json({ data: [] });
  } catch (error) {
    next(error);
  }
};

exports.submitJob = async (req, res, next) => {
  try {
    const { type, payload, projectId } = req.body;

    if (!type || !payload) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Type and payload are required'
      });
    }

    const job = await jobRepository.create({
      id: uuidv4(),
      type,
      status: 'pending',
      payload,
      userId: req.user.id,
      projectId: projectId || null,
      createdAt: new Date()
    });

    // Queue the job
    await enqueueJob(job);

    // Update status to queued
    await jobRepository.update(job.id, { status: 'queued' });

    res.status(201).json({
      message: 'Job submitted successfully',
      data: job
    });
  } catch (error) {
    next(error);
  }
};

exports.getJob = async (req, res, next) => {
  try {
    const job = await jobRepository.findById(req.params.jobId);

    if (!job || job.userId !== req.user.id) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Job not found'
      });
    }

    res.json({ data: job });
  } catch (error) {
    next(error);
  }
};

exports.cancelJob = async (req, res, next) => {
  try {
    const job = await jobRepository.findById(req.params.jobId);

    if (!job || job.userId !== req.user.id) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Job not found'
      });
    }

    if (job.status === 'completed' || job.status === 'failed') {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Cannot cancel completed or failed job'
      });
    }

    await jobRepository.update(job.id, { status: 'cancelled' });

    res.json({
      message: 'Job cancelled successfully'
    });
  } catch (error) {
    next(error);
  }
};
