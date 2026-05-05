const express = require('express');
const { PrismaClient } = require('@prisma/client');
const cors = require('cors');

const app = express();
const prisma = new PrismaClient();

app.use(express.json());
app.use(cors());

app.get('/', (req, res) => {
  res.json({ message: 'API GameHub rodando!' });
});

app.post('/jogadores', async (req, res) => {
  try {
    const { nick, jogo, plataforma, idade } = req.body;

    console.log('Dados recebidos:', { nick, jogo, plataforma, idade });

    if (!nick || !jogo || !plataforma || !idade) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
    }

    if (idade < 18) {
      return res.status(400).json({ error: 'Apenas maiores de 18 anos podem se cadastrar' });
    }

    const novoJogador = await prisma.jogador.create({
      data: { nick, jogo, plataforma, idade }
    });

    res.status(201).json({ message: 'Jogador cadastrado com sucesso!', jogador: novoJogador });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao cadastrar jogador' });
  }
});

app.get('/jogadores', async (req, res) => {
  try {
    const jogadores = await prisma.jogador.findMany({
      orderBy: { id: 'desc' }
    });
    res.json(jogadores);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar jogadores' });
  }
});

app.delete('/jogadores/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await prisma.jogador.delete({ where: { id } });
    res.json({ message: 'Jogador deletado com sucesso' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Jogador não encontrado' });
    }
    console.error(error);
    res.status(500).json({ error: 'Erro ao deletar jogador' });
  }
});

app.delete('/jogadores', async (req, res) => {
  try {
    const result = await prisma.jogador.deleteMany();
    res.json({ message: `${result.count} jogador(es) deletado(s)` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao deletar todos os jogadores' });
  }
});

app.listen(3001, () => {
  console.log('🚀 Servidor rodando na porta 3000');
  console.log('📡 API disponível em: http://localhost:3000');
});
