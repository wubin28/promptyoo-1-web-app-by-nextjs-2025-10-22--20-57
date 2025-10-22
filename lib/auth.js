import { verify } from 'jsonwebtoken';

export const authenticate = (handler) => async (req, res) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const decoded = verify(token, process.env.JWT_SECRET || 'your-secret-key');
    req.user = decoded;
    return handler(req, res);
  } catch (error) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
};

export const getUserId = (req) => {
  const token = req.cookies.token;
  if (!token) return null;
  
  try {
    const decoded = verify(token, process.env.JWT_SECRET || 'your-secret-key');
    return decoded.userId;
  } catch (error) {
    return null;
  }
};