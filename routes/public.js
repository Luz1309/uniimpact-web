const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Página de inicio pública
router.get('/', (req, res) => {
  res.sendFile('index.html', { root: './public' });
});

// Página pública de campañas
router.get('/campanas', (req, res) => {
  res.sendFile('campanas.html', { root: './public' });
});

// API: listar campañas (pública)
router.get('/api/campanas', async (req, res) => {
  try {
    const { categoria, estado = 'activa' } = req.query;
    let query = 'SELECT * FROM campanas WHERE estado = ?';
    const params = [estado];

    if (categoria) {
      query += ' AND categoria = ?';
      params.push(categoria);
    }

    query += ' ORDER BY destacada DESC, created_at DESC';
    const [campanas] = await db.execute(query, params);
    res.json({ ok: true, campanas });
  } catch (err) {
    console.error(err);
    res.json({ ok: false, msg: 'Error cargando campañas' });
  }
});

// API: detalle de campaña (pública)
router.get('/api/campanas/:id', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM campanas WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.json({ ok: false, msg: 'Campaña no encontrada' });

    // Donaciones recientes (anónimas filtradas)
    const [donaciones] = await db.execute(`
      SELECT d.monto, d.mensaje, d.created_at,
             IF(d.anonima = 1, 'Anónimo', u.nombre) AS donante
      FROM donaciones d
      LEFT JOIN usuarios u ON d.usuario_id = u.id
      WHERE d.campana_id = ? AND d.estado = 'completada'
      ORDER BY d.created_at DESC LIMIT 5
    `, [req.params.id]);

    res.json({ ok: true, campana: rows[0], donaciones });
  } catch (err) {
    res.json({ ok: false, msg: 'Error' });
  }
});

// Donación pública (sin cuenta)
router.post('/api/donar-publico', async (req, res) => {
  const { campana_id, monto, mensaje } = req.body;
  if (!campana_id || !monto || monto <= 0) {
    return res.json({ ok: false, msg: 'Datos inválidos' });
  }
  try {
    await db.execute(
      'INSERT INTO donaciones (usuario_id, campana_id, monto, mensaje, anonima) VALUES (NULL, ?, ?, ?, 1)',
      [campana_id, monto, mensaje || null]
    );
    await db.execute(
      'UPDATE campanas SET total_recaudado = total_recaudado + ? WHERE id = ?',
      [monto, campana_id]
    );
    res.json({ ok: true, msg: '¡Gracias por tu donación!' });
  } catch (err) {
    res.json({ ok: false, msg: 'Error procesando la donación' });
  }
});

module.exports = router;
