const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { redirectIfAuth } = require('../middleware/auth');
require('dotenv').config();

// GET /login
router.get('/login', redirectIfAuth, (req, res) => {
  res.sendFile('login.html', { root: './public' });
});

// GET /registro
router.get('/registro', redirectIfAuth, (req, res) => {
  res.sendFile('registro.html', { root: './public' });
});

// POST /api/registro
router.post('/api/registro', async (req, res) => {
  const { nombre, email, password, telefono, ciudad } = req.body;

  if (!nombre || !email || !password) {
    return res.json({ ok: false, msg: 'Nombre, email y contraseña son requeridos' });
  }

  if (password.length < 6) {
    return res.json({ ok: false, msg: 'La contraseña debe tener al menos 6 caracteres' });
  }

  try {
    const [existe] = await db.execute('SELECT id FROM usuarios WHERE email = ?', [email]);
    if (existe.length > 0) {
      return res.json({ ok: false, msg: 'Este email ya está registrado' });
    }

    const hash = await bcrypt.hash(password, 12);
    const [result] = await db.execute(
      'INSERT INTO usuarios (nombre, email, password, telefono, ciudad) VALUES (?, ?, ?, ?, ?)',
      [nombre, email, hash, telefono || null, ciudad || null]
    );

    const token = jwt.sign(
      { id: result.insertId, nombre, email, rol: 'usuario' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.cookie('token', token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.json({ ok: true, msg: '¡Registro exitoso!', redirect: '/dashboard' });

  } catch (err) {
    console.error(err);
    res.json({ ok: false, msg: 'Error del servidor. Intenta más tarde.' });
  }
});

// POST /api/login
router.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.json({ ok: false, msg: 'Email y contraseña son requeridos' });
  }

  try {
    const [rows] = await db.execute('SELECT * FROM usuarios WHERE email = ? AND activo = 1', [email]);
    if (rows.length === 0) {
      return res.json({ ok: false, msg: 'Email o contraseña incorrectos' });
    }

    const usuario = rows[0];
    const match = await bcrypt.compare(password, usuario.password);
    if (!match) {
      return res.json({ ok: false, msg: 'Email o contraseña incorrectos' });
    }

    const token = jwt.sign(
      { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.cookie('token', token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.json({ ok: true, msg: 'Bienvenido/a', redirect: '/dashboard' });

  } catch (err) {
    console.error(err);
    res.json({ ok: false, msg: 'Error del servidor. Intenta más tarde.' });
  }
});

// GET /logout
router.get('/logout', (req, res) => {
  res.clearCookie('token');
  res.redirect('/?msg=Sesión+cerrada+correctamente');
});

module.exports = router;
