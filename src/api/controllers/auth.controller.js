const authService = require('../../domain/services/auth.service');
const logger = require('../../utils/logger');

exports.register = async (req, res, next) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Email, password, and name are required'
      });
    }

    const result = await authService.register({ email, password, name });

    res.status(201).json({
      message: 'User registered successfully',
      data: result
    });
  } catch (error) {
    if (error.message === 'User already exists') {
      return res.status(409).json({
        error: 'Conflict',
        message: error.message
      });
    }
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Email and password are required'
      });
    }

    const result = await authService.login(email, password);

    res.json({
      message: 'Login successful',
      data: result
    });
  } catch (error) {
    if (error.message === 'Invalid credentials') {
      return res.status(401).json({
        error: 'Unauthorized',
        message: error.message
      });
    }
    next(error);
  }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Refresh token is required'
      });
    }

    const result = await authService.refreshAccessToken(refreshToken);

    res.json({
      message: 'Token refreshed successfully',
      data: result
    });
  } catch (error) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid refresh token'
    });
  }
};

exports.logout = async (req, res, next) => {
  try {
    await authService.logout(req.user.id);

    res.json({
      message: 'Logout successful'
    });
  } catch (error) {
    next(error);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Old password and new password are required'
      });
    }

    await authService.changePassword(req.user.id, oldPassword, newPassword);

    res.json({
      message: 'Password changed successfully'
    });
  } catch (error) {
    if (error.message === 'Invalid old password') {
      return res.status(401).json({
        error: 'Unauthorized',
        message: error.message
      });
    }
    next(error);
  }
};