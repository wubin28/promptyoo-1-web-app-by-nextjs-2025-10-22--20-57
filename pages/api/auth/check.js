import { verify } from 'jsonwebtoken';
import { users } from '../../../lib/users';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const decoded = verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const user = users.find(u => u.id === decoded.userId);
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    return res.status(200).json({ 
      user: {
        id: user.id,
        username: user.username
      }
    });
  } catch (error) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
}