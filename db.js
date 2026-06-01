import { Sequelize, DataTypes } from 'sequelize';

// Configuración de la conexión a PostgreSQL mediante variables de entorno
const db = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    dialectOptions: {
        ssl: {
            require: true,
            rejectUnauthorized: false
        }
    }
});

// Definición del modelo de Película
export const Pelicula = db.define('Pelicula', {
    titulo: { 
        type: DataTypes.STRING, 
        allowNull: false 
    },
    genero: { 
        type: DataTypes.STRING 
    },
    director: { 
        type: DataTypes.STRING 
    }
});

// Sincronización del modelo con la base de datos
await db.sync();