import * as authService from '../services/auth.service.js';

export const register = async (req, res, next) => {
  try {
    const result = await authService.registerUser(req.body);
    res.status(201).json({ data: result, code: 'SUCCESS', details: {} });
  } catch (error) {
    next(error); 
  }
};

export const login = async (req, res, next) => {
  try {
    const tokens = await authService.loginUser(req.body);
    res.status(200).json({ data: tokens, code: 'SUCCESS', details: {} });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const tokens = await authService.refreshToken(req.body.refresh_token);
    res.status(200).json({ data: tokens, code: 'SUCCESS', details: {} });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const { refresh_token } = req.body;
    if (refresh_token) {
      await authService.logoutUser(refresh_token);
    }
    res.status(200).json({ data: { message: 'Logged out successfully' }, code: 'SUCCESS', details: {} });
  } catch (error) {
    next(error);
  }
};

export const logoutAllDevices = async (req, res, next) => {
  try {
    const userId = req.user.id; 
    const result = await authService.logoutAllDevices(userId);

    res.status(200).json({ data: result, code: 'SUCCESS', details: {} });
  } catch (error) {
    next(error);
  }
};
