const jwt = require('jsonwebtoken');
require('dotenv').config();

// Middleware: requiere que el usuario esté autenticado
const requireAuth = (req, res, next) => {
  const token = req.cookies?.token || req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.redirect('/login?msg=Debes+iniciar+sesión+para+acceder');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.clearCookie('token');
    return res.redirect('/login?msg=Sesión+expirada,+inicia+sesión+nuevamente');
  }
};

// Middleware: redirige al dashboard si ya está autenticado
const redirectIfAuth = (req, res, next) => {
  const token = req.cookies?.token;
  if (token) {
    try {
      jwt.verify(token, process.env.JWT_SECRET);
      return res.redirect('/dashboard');
    } catch (e) {
      res.clearCookie('token');
    }
  }
  next();
};

// Middleware: solo admins
const requireAdmin = (req, res, next) => {
  if (req.user?.rol !== 'admin') {
    return res.status(403).json({ error: 'Acceso denegado' });
  }
  next();
};

// Helper para pasar usuario a las vistas
const setUserLocals = (req, res, next) => {
  const token = req.cookies?.token;
  if (token) {
    try {
      res.locals.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch (e) {
      res.locals.user = null;
    }
  } else {
    res.locals.user = null;
  }
  next();
};

module.exports = { requireAuth, redirectIfAuth, requireAdmin, setUserLocals };
