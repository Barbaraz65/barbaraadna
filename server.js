const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());
app.use(bodyParser.json());

// Conexão com MariaDB
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'lhvr@2023', // Sua senha do MariaDB
    database: 'gamehub_db'
});

// Conectar ao banco
db.connect((err) => {
    if (err) {
        console.error('❌ Erro ao conectar ao MariaDB:', err);
        return;
    }
    console.log('✅ Conectado ao MariaDB!');
});

// ========== ROTAS DA API ==========

// GET - Buscar todos os jogadores
app.get('/jogadores', (req, res) => {
    db.query('SELECT * FROM jogadores', (err, results) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(results);
    });
});

// POST - Cadastrar novo jogador
app.post('/jogadores', (req, res) => {
    const { nome, idade, jogo, plataforma } = req.body;
    
    const sql = 'INSERT INTO jogadores (nome, idade, jogo, plataforma) VALUES (?, ?, ?, ?)';
    db.query(sql, [nome, idade, jogo, plataforma], (err, result) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ 
            id: result.insertId, 
            nome, 
            idade, 
            jogo, 
            plataforma 
        });
    });
});

// DELETE - Deletar jogador por ID
app.delete('/jogadores/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM jogadores WHERE id = ?', [id], (err, result) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (result.affectedRows === 0) {
            res.status(404).json({ message: 'Jogador não encontrado!' });
            return;
        }
        res.json({ message: 'Jogador deletado com sucesso!' });
    });
});

// DELETE - Deletar TODOS os jogadores (para o botão "Excluir tudo")
app.delete('/jogadores', (req, res) => {
    db.query('DELETE FROM jogadores', (err, result) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ 
            message: 'Todos os jogadores foram deletados!', 
            deletedCount: result.affectedRows 
        });
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});