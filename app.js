import express from 'express';
import jwt from 'jsonwebtoken'; // 1. Importamos la librería de tokens
import { Pelicula } from './db.js';

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
// 2. Definimos una llave secreta 
const SECRET_KEY = "mi_clave_secreta_segura"; 

// ==========================================
// RUTA DE LOGIN (Genera el Token)
// ==========================================
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    // Simulamos un usuario admin con contraseña 1234
    if (username === "admin" && password === "1234") {
        // Datos que irán dentro del token
        const user = { id: 1, name: "Admin", email: "admin@cine.com" };
        
        // Generamos el token firmado que expira en 1 hora
        const token = jwt.sign({ user }, SECRET_KEY, { expiresIn: '1h' });
        
        res.status(200).json({ mensaje: "Login exitoso", token });
    } else {
        res.status(401).json({ mensaje: "Credenciales incorrectas" });
    }
});

// ==========================================
// MIDDLEWARE 
// ==========================================
const verificarToken = (req, res, next) => {
    // Busca el token en los Headers de la petición
    const authHeader = req.headers['authorization'];
    
    if (!authHeader) {
        return res.status(401).json({ mensaje: "Token requerido. Acceso denegado." });
    }
    
    // El formato es "Bearer <token>", así que lo separamos por el espacio
    const token = authHeader.split(" ")[1];
    
    // Verificamos si el token es válido usando nuestra llave secreta
    jwt.verify(token, SECRET_KEY, (err, decoded) => {
        if (err) {
            return res.status(403).json({ mensaje: "Token inválido o expirado" });
        }
        // Si todo está bien, lo dejamos pasar a la ruta solicitada
        req.user = decoded;
        next();
    });
};

// ==========================================
// RUTAS PROTEGIDAS DEL CRUD DE PELÍCULAS
// ==========================================

// 1. RUTA GET: Consultar todas las películas
app.get('/api/peliculas', verificarToken, async (req, res) => {
    try {
        const lista = await Pelicula.findAll();
        res.status(200).json(lista);
    } catch (error) {
        res.status(500).json({ mensaje: "Error al consultar la BD" });
    }
});

// 2. RUTA POST: Crear una nueva película
app.post('/api/peliculas', verificarToken, async (req, res) => {
    try {
        const nuevaPelicula = await Pelicula.create(req.body);
        res.status(201).json(nuevaPelicula);
    } catch (error) {
        res.status(500).json({ mensaje: "Error al insertar la película" });
    }
});

// 3. RUTA PUT: Actualizar una película existente por ID
app.put('/api/peliculas/:id', verificarToken, async (req, res) => {
    try {
        const pelicula = await Pelicula.findByPk(req.params.id);
        if (pelicula) {
            await pelicula.update(req.body);
            res.status(200).json(pelicula);
        } else {
            res.status(404).json({ mensaje: "Película no encontrada" });
        }
    } catch (error) {
        res.status(500).json({ mensaje: "Error al actualizar la película" });
    }
});

// 4. RUTA DELETE: Eliminar una película por ID
app.delete('/api/peliculas/:id', verificarToken, async (req, res) => {
    try {
        const pelicula = await Pelicula.findByPk(req.params.id);
        if (pelicula) {
            await pelicula.destroy();
            res.status(200).json({ mensaje: "Película eliminada correctamente" });
        } else {
            res.status(404).json({ mensaje: "Película no encontrada" });
        }
    } catch (error) {
        res.status(500).json({ mensaje: "Error al eliminar la película" });
    }
});

// Función para insertar datos de prueba automáticamente
const insertarDatos = async () => {
    const total = await Pelicula.count();
    if (total === 0) {
        await Pelicula.create({ titulo: "Interstellar", genero: "Sci-Fi", director: "Christopher Nolan" });
        await Pelicula.create({ titulo: "Gladiador", genero: "Acción", director: "Ridley Scott" });
        console.log("Películas de ejemplo agregadas.");
    }
};

// Arranque del servidor
app.listen(PORT, async () => {
    await insertarDatos();
    console.log(`Servidor iniciado en el puerto ${PORT}`);
});