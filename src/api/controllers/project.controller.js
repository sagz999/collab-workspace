const projectService = require('../../domain/services/project.service');

exports.listProjects = async (req, res, next) => {
  try {
    const projects = await projectService.getUserProjects(req.user.id);
    res.json({ data: projects });
  } catch (error) {
    next(error);
  }
};

exports.createProject = async (req, res, next) => {
  try {
    const { name, description, settings } = req.body;

    if (!name) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Project name is required'
      });
    }

    const project = await projectService.createProject(req.user.id, {
      name,
      description,
      settings
    });

    res.status(201).json({
      message: 'Project created successfully',
      data: project
    });
  } catch (error) {
    next(error);
  }
};

exports.getProject = async (req, res, next) => {
  try {
    const project = await projectService.getProject(req.params.projectId, req.user.id);
    res.json({ data: project });
  } catch (error) {
    if (error.message === 'Access denied' || error.message === 'Project not found') {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Project not found'
      });
    }
    next(error);
  }
};

exports.updateProject = async (req, res, next) => {
  try {
    const project = await projectService.updateProject(
      req.params.projectId,
      req.user.id,
      req.body
    );

    res.json({
      message: 'Project updated successfully',
      data: project
    });
  } catch (error) {
    if (error.message === 'Insufficient permissions') {
      return res.status(403).json({
        error: 'Forbidden',
        message: error.message
      });
    }
    next(error);
  }
};

exports.deleteProject = async (req, res, next) => {
  try {
    await projectService.deleteProject(req.params.projectId, req.user.id);

    res.json({
      message: 'Project deleted successfully'
    });
  } catch (error) {
    if (error.message === 'Only project owner can delete project') {
      return res.status(403).json({
        error: 'Forbidden',
        message: error.message
      });
    }
    next(error);
  }
};

exports.inviteCollaborator = async (req, res, next) => {
  try {
    const { email, role } = req.body;

    if (!email || !role) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Email and role are required'
      });
    }

    const member = await projectService.inviteCollaborator(
      req.params.projectId,
      req.user.id,
      email,
      role
    );

    res.status(201).json({
      message: 'Collaborator invited successfully',
      data: member
    });
  } catch (error) {
    if (error.message.includes('not found') || error.message.includes('already a member')) {
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message
      });
    }
    next(error);
  }
};

exports.getMembers = async (req, res, next) => {
  try {
    const members = await projectService.getProjectMembers(
      req.params.projectId,
      req.user.id
    );

    res.json({ data: members });
  } catch (error) {
    next(error);
  }
};

exports.updateMemberRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!role) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Role is required'
      });
    }

    await projectService.updateMemberRole(
      req.params.projectId,
      req.user.id,
      req.params.userId,
      role
    );

    res.json({
      message: 'Member role updated successfully'
    });
  } catch (error) {
    if (error.message.includes('Only owner') || error.message.includes('Cannot change')) {
      return res.status(403).json({
        error: 'Forbidden',
        message: error.message
      });
    }
    next(error);
  }
};

exports.removeMember = async (req, res, next) => {
  try {
    await projectService.removeMember(
      req.params.projectId,
      req.user.id,
      req.params.userId
    );

    res.json({
      message: 'Member removed successfully'
    });
  } catch (error) {
    if (error.message.includes('Only owner') || error.message.includes('Cannot remove')) {
      return res.status(403).json({
        error: 'Forbidden',
        message: error.message
      });
    }
    next(error);
  }
};