const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('/tmp/verdetech.db');

db.serialize(() => {
  // Tabela de leituras dos sensores IoT
  db.run(`
    CREATE TABLE IF NOT EXISTS leituras (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      setor TEXT NOT NULL,
      umidade_solo INTEGER NOT NULL,
      temperatura REAL NOT NULL,
      distancia_tanque INTEGER NOT NULL,
      status_bomba TEXT NOT NULL,
      data_hora TEXT NOT NULL
    )
  `);

  // Tabela de acionamentos e auditoria de irrigação
  db.run(`
    CREATE TABLE IF NOT EXISTS irrigacoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      setor TEXT NOT NULL,
      modo TEXT NOT NULL,
      duracao_seg INTEGER NOT NULL,
      responsavel TEXT NOT NULL,
      observacao TEXT NOT NULL,
      data_hora TEXT NOT NULL
    )
  `);

  // Popula dados iniciais de demonstração caso a tabela esteja vazia
  db.get('SELECT COUNT(*) AS total FROM leituras', [], (err, row) => {
    if (!err && row && row.total === 0) {
      const agora = new Date().toLocaleString('pt-BR');
      const stmt = db.prepare(`
        INSERT INTO leituras (setor, umidade_solo, temperatura, distancia_tanque, status_bomba, data_hora)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      stmt.run('Canteiro 01 - Hortaliças', 38, 26.5, 12, 'IRRIGANDO', agora);
      stmt.run('Canteiro 02 - Temperos', 64, 25.8, 12, 'EM ESPERA', agora);
      stmt.run('Canteiro 03 - Mudas', 41, 27.2, 14, 'IRRIGANDO', agora);
      stmt.run('Estufa Comunitária', 72, 24.9, 14, 'EM ESPERA', agora);
      stmt.finalize();
    }
  });
});

module.exports = db;