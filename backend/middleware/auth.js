const jwt = require('jsonwebtoken');

// Runs before protected routes: reads the token, finds out which user is calling
module.exports = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ msg: 'No token, please log in' });
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch {
    res.status(401).json({ msg: 'Invalid or expired token' });
  }
};
