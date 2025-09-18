const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('../'));

// Database connection
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'catalogg_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
}).promise();

// Test database connection
pool.getConnection()
    .then(connection => {
        console.log('Successfully connected to MySQL database');
        connection.release();
    })
    .catch(err => {
        console.error('Error connecting to the database:', err);
        process.exit(1);
    });

// Authentication middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access denied' });
    }

    jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key', (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid token' });
        }
        req.user = user;
        next();
    });
};

// Login route
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    
    if (username === (process.env.ADMIN_USERNAME || 'admin') && 
        password === (process.env.ADMIN_PASSWORD || 'admin123')) {
        const token = jwt.sign(
            { username: username },
            process.env.JWT_SECRET || 'your_jwt_secret_key',
            { expiresIn: '24h' }
        );
        res.json({ token });
    } else {
        res.status(401).json({ error: 'Invalid credentials' });
    }
});

// Get all products
app.get('/api/products', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM products');
        console.log('Products fetched:', rows.length);
        res.json(rows);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ error: error.message });
    }
});

// Add a new product
app.post('/api/products', authenticateToken, async (req, res) => {
    try {
        const { name, partNumber, description, company, category, images } = req.body;
        const [result] = await pool.query(
            'INSERT INTO products (name, partNumber, description, company, category, images) VALUES (?, ?, ?, ?, ?, ?)',
            [name, partNumber, description, company, category, JSON.stringify(images)]
        );
        res.json({ id: result.insertId, ...req.body });
    } catch (error) {
        console.error('Error adding product:', error);
        res.status(500).json({ error: error.message });
    }
});

// Update a product
app.put('/api/products/:id', authenticateToken, async (req, res) => {
    try {
        const { name, partNumber, description, company, category, images } = req.body;
        await pool.query(
            'UPDATE products SET name = ?, partNumber = ?, description = ?, company = ?, category = ?, images = ? WHERE id = ?',
            [name, partNumber, description, company, category, JSON.stringify(images), req.params.id]
        );
        res.json({ id: req.params.id, ...req.body });
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ error: error.message });
    }
});

// Delete a product
app.delete('/api/products/:id', authenticateToken, async (req, res) => {
    try {
        await pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ error: error.message });
    }
});

// Initialize database
async function initializeDatabase() {
    try {
        console.log('Starting database initialization...');
        
        // Create database if it doesn't exist
        await pool.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'catalogg_db'}`);
        console.log('Database created or already exists');
        
        // Create products table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS products (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                partNumber VARCHAR(255) NOT NULL,
                description TEXT,
                company VARCHAR(255),
                category VARCHAR(50),
                images JSON
            )
        `);
        console.log('Products table created or already exists');

        // Check if products table is empty
        const [products] = await pool.query('SELECT COUNT(*) as count FROM products');
        console.log('Current products count:', products[0].count);
        
        if (products[0].count === 0) {
            console.log('Products table is empty, importing initial data...');
            try {
                const initialData = JSON.parse(fs.readFileSync('./products.json', 'utf8'));
                console.log('Found', initialData.length, 'products to import');
                
                for (const product of initialData) {
                    await pool.query(
                        'INSERT INTO products (id, name, partNumber, description, company, category, images) VALUES (?, ?, ?, ?, ?, ?, ?)',
                        [product.id, product.name, product.partNumber, product.description, product.company, product.category, JSON.stringify(product.images)]
                    );
                }
                console.log('Initial data import complete');
            } catch (err) {
                console.error('Error reading or parsing products.json:', err);
            }
        }
    } catch (error) {
        console.error('Database initialization error:', error);
    }
}

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    initializeDatabase();
}); 