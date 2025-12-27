const express = require('express');
const router = express.Router();
const projectController = require('../controllers/project.controller');
const { authenticate, checkResourceAccess } = require('../middlewares/auth.middleware');
const { readLimiter, writeLimiter } = require('../middlewares/rateLimit.middleware');

router.use(authenticate);

router.get('/', readLimiter, projectController.listProjects);
router.post('/', writeLimiter, projectController.createProject);
router.get('/:projectId', readLimiter, checkResourceAccess('viewer'), projectController.getProject);
router.patch('/:projectId', writeLimiter, checkResourceAccess('collaborator'), projectController.updateProject);
router.delete('/:projectId', writeLimiter, checkResourceAccess('owner'), projectController.deleteProject);
router.post('/:projectId/invite', writeLimiter, checkResourceAccess('collaborator'), projectController.inviteCollaborator);
router.get('/:projectId/members', readLimiter, checkResourceAccess('viewer'), projectController.getMembers);
router.patch('/:projectId/members/:userId', writeLimiter, checkResourceAccess('owner'), projectController.updateMemberRole);
router.delete('/:projectId/members/:userId', writeLimiter, checkResourceAccess('owner'), projectController.removeMember);

module.exports = router;