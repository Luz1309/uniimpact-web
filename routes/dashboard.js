const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

// GET /dashboard – Panel personal del usuario
router.get('/dashboard', requireAuth, async (req, res) => {
  res.sendFile('dashboard.html', { root: './public' });
});

// API: datos del dashboard (usuario autenticado)
router.get('/api/dashboard', requireAuth, async (req, res) => {
  const userId = req.user.id;
  try {
    // Datos del usuario
    const [usuario] = await db.execute(
      'SELECT id, nombre, email, telefono, ciudad, created_at FROM usuarios WHERE id = ?',
      [userId]
    );

    // Mis donaciones
    const [donaciones] = await db.execute(`
      SELECT d.id, d.monto, d.created_at, d.estado, c.titulo AS campana
      FROM donaciones d
      JOIN campanas c ON d.campana_id = c.id
      WHERE d.usuario_id = ?
      ORDER BY d.created_at DESC LIMIT 10
    `, [userId]);

    // Total donado
    const [totalDonado] = await db.execute(
      'SELECT COALESCE(SUM(monto), 0) AS total FROM donaciones WHERE usuario_id = ? AND estado = "completada"',
      [userId]
    );

    // Mis proyectos / participaciones
    const [proyectos] = await db.execute(`
      SELECT p.id, p.titulo, p.categoria, p.estado, p.progreso, pa.rol, pa.fecha_union
      FROM participaciones pa
      JOIN proyectos p ON pa.proyecto_id = p.id
      WHERE pa.usuario_id = ?
    `, [userId]);

    // Todos los proyectos disponibles para unirse
    const [todosProyectos] = await db.execute(
      'SELECT id, titulo, descripcion, categoria, estado, progreso FROM proyectos'
    );

    res.json({
      ok: true,
      usuario: usuario[0],
      donaciones,
      totalDonado: totalDonado[0].total,
      proyectos,
      todosProyectos
    });
  } catch (err) {
    console.error(err);
    res.json({ ok: false, msg: 'Error cargando datos' });
  }
});

// API: hacer donación (usuario autenticado)
router.post('/api/donar', requireAuth, async (req, res) => {
  const { campana_id, monto, mensaje, anonima } = req.body;
  const userId = req.user.id;

  if (!campana_id || !monto || monto <= 0) {
    return res.json({ ok: false, msg: 'Datos inválidos' });
  }

  try {
    await db.execute(
      'INSERT INTO donaciones (usuario_id, campana_id, monto, mensaje, anonima) VALUES (?, ?, ?, ?, ?)',
      [userId, campana_id, monto, mensaje || null, anonima ? 1 : 0]
    );

    await db.execute(
      'UPDATE campanas SET total_recaudado = total_recaudado + ? WHERE id = ?',
      [monto, campana_id]
    );

    res.json({ ok: true, msg: '¡Donación realizada con éxito! Gracias por tu apoyo.' });
  } catch (err) {
    console.error(err);
    res.json({ ok: false, msg: 'Error procesando la donación' });
  }
});

// API: unirse a proyecto
router.post('/api/proyectos/unirse', requireAuth, async (req, res) => {
  const { proyecto_id } = req.body;
  const userId = req.user.id;

  try {
    const [existe] = await db.execute(
      'SELECT id FROM participaciones WHERE usuario_id = ? AND proyecto_id = ?',
      [userId, proyecto_id]
    );

    if (existe.length > 0) {
      return res.json({ ok: false, msg: 'Ya eres parte de este proyecto' });
    }

    await db.execute(
      'INSERT INTO participaciones (usuario_id, proyecto_id) VALUES (?, ?)',
      [userId, proyecto_id]
    );

    res.json({ ok: true, msg: '¡Te has unido al proyecto exitosamente!' });
  } catch (err) {
    console.error(err);
    res.json({ ok: false, msg: 'Error al unirse al proyecto' });
  }
});

// API: actualizar perfil
router.put('/api/perfil', requireAuth, async (req, res) => {
  const { nombre, telefono, ciudad } = req.body;
  const userId = req.user.id;

  try {
    await db.execute(
      'UPDATE usuarios SET nombre = ?, telefono = ?, ciudad = ? WHERE id = ?',
      [nombre, telefono || null, ciudad || null, userId]
    );
    res.json({ ok: true, msg: 'Perfil actualizado correctamente' });
  } catch (err) {
    res.json({ ok: false, msg: 'Error al actualizar perfil' });
  }
});

module.exports = router;
