require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Importar middleware de usuario en locals
const { setUserLocals } = require('./middleware/auth');
app.use(setUserLocals);

// Rutas
app.use('/', require('./routes/public'));
app.use('/', require('./routes/auth'));
app.use('/', require('./routes/dashboard'));

// 404
app.use((req, res) => {
  res.status(404).sendFile('404.html', { root: './public' });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`\n🌿 UNIIMPACT corriendo en http://localhost:${PORT}`);
  console.log(`   Presiona CTRL+C para detener\n`);
});
