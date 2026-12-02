const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Rota raiz de verificação da API
app.get('/', (req, res) => {
  res.send('API VerdeTech IoT - Sistema Inteligente de Horta Urbana rodando!');
});

// Autenticação corporativa
app.post('/login', (req, res) => {
  const { email, senha } = req.body;
  if (email === 'admin@verdetech.com.br' && senha === 'verde2026') {
    return res.json({
      token: 'verdetech-iot-token-2026',
      usuario: {
        nome: 'Gestor VerdeTech',
        cargo: 'Coordenação Horta Comunitária',
        email
      }
    });
  }
  return res.status(401).json({ erro: 'E-mail ou senha inválidos. Utilize as credenciais de teste abaixo.' });
});

// Listar leituras dos sensores
app.get('/leituras', (req, res) => {
  db.all('SELECT * FROM leituras ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ erro: err.message });
    res.json(rows);
  });
});

// Registrar nova leitura de telemetria (aplica regra lógica AND)
app.post('/leituras', (req, res) => {
  const { setor, umidade_solo, temperatura, distancia_tanque } = req.body;
  const umidade = Number(umidade_solo);
  const temp = Number(temperatura);
  const distancia = Number(distancia_tanque);

  if (!setor || Number.isNaN(umidade) || Number.isNaN(temp) || Number.isNaN(distancia)) {
    return res.status(400).json({ erro: 'Preencha setor, umidade do solo, temperatura e nível do tanque.' });
  }

  // Regra lógica AND idêntica ao firmware Arduino: umidade < 50% E distância <= 25 cm
  const statusBomba = (umidade < 50 && distancia <= 25) ? 'IRRIGANDO' : 'EM ESPERA';
  const dataHora = new Date().toLocaleString('pt-BR');

  const sql = `
    INSERT INTO leituras (setor, umidade_solo, temperatura, distancia_tanque, status_bomba, data_hora)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  db.run(sql, [setor, umidade, temp, distancia, statusBomba, dataHora], function (err) {
    if (err) return res.status(500).json({ erro: err.message });
    res.status(201).json({
      mensagem: `Leitura registada com sucesso! Estado da bomba: ${statusBomba}.`,
      id: this.lastID,
      status_bomba: statusBomba
    });
  });
});

// Remover leitura
app.delete('/leituras/:id', (req, res) => {
  db.run('DELETE FROM leituras WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ erro: err.message });
    if (this.changes === 0) return res.status(404).json({ erro: 'Leitura não encontrada.' });
    res.json({ mensagem: 'Registo removido com sucesso!' });
  });
});

// Listar histórico de irrigações
app.get('/irrigacoes', (req, res) => {
  db.all('SELECT * FROM irrigacoes ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ erro: err.message });
    res.json(rows);
  });
});

// Registrar acionamento de irrigação
app.post('/irrigacoes', (req, res) => {
  const { setor, modo, duracao_seg, responsavel, observacao } = req.body;
  const duracao = Number(duracao_seg);

  if (!setor || !modo || !duracao || duracao <= 0 || !observacao) {
    return res.status(400).json({ erro: 'Preencha todos os campos da irrigação corretamente.' });
  }

  const dataHora = new Date().toLocaleString('pt-BR');
  const sql = `
    INSERT INTO irrigacoes (setor, modo, duracao_seg, responsavel, observacao, data_hora)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  db.run(sql, [setor, modo, duracao, responsavel || 'Gestor VerdeTech', observacao, dataHora], function (err) {
    if (err) return res.status(500).json({ erro: err.message });
    res.status(201).json({
      mensagem: `Irrigação (${modo}) registada para ${setor} por ${duracao}s!`,
      id: this.lastID
    });
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor VerdeTech IoT rodando em http://localhost:${PORT}/`);
  });
}

module.exports = app;