const fs = require('fs');

function criarBancoMemoria() {
  const arquivoTmp = '/tmp/verdetech.json';
  const agora = new Date().toLocaleString('pt-BR');

  const dadosIniciais = {
    lastLeituraId: 4,
    lastIrrigacaoId: 0,
    leituras: [
      { id: 1, setor: 'Canteiro 01 - Hortaliças', umidade_solo: 38, temperatura: 26.5, distancia_tanque: 12, status_bomba: 'IRRIGANDO', data_hora: agora },
      { id: 2, setor: 'Canteiro 02 - Temperos', umidade_solo: 64, temperatura: 25.8, distancia_tanque: 12, status_bomba: 'EM ESPERA', data_hora: agora },
      { id: 3, setor: 'Canteiro 03 - Mudas', umidade_solo: 41, temperatura: 27.2, distancia_tanque: 14, status_bomba: 'IRRIGANDO', data_hora: agora },
      { id: 4, setor: 'Estufa Comunitária', umidade_solo: 72, temperatura: 24.9, distancia_tanque: 14, status_bomba: 'EM ESPERA', data_hora: agora }
    ],
    irrigacoes: []
  };

  const lerDados = () => {
    try {
      if (fs.existsSync(arquivoTmp)) {
        return JSON.parse(fs.readFileSync(arquivoTmp, 'utf8'));
      }
    } catch (_) {}
    fs.writeFileSync(arquivoTmp, JSON.stringify(dadosIniciais));
    return JSON.parse(JSON.stringify(dadosIniciais));
  };

  const salvarDados = (dados) => {
    try {
      fs.writeFileSync(arquivoTmp, JSON.stringify(dados));
    } catch (_) {}
  };

  return {
    all(sql, params, cb) {
      const dados = lerDados();
      if (sql.includes('FROM leituras')) {
        return cb(null, [...dados.leituras].sort((a, b) => b.id - a.id));
      }
      if (sql.includes('FROM irrigacoes')) {
        return cb(null, [...dados.irrigacoes].sort((a, b) => b.id - a.id));
      }
      cb(null, []);
    },
    run(sql, params, cb) {
      const dados = lerDados();
      if (sql.includes('INSERT INTO leituras')) {
        dados.lastLeituraId += 1;
        const novoId = dados.lastLeituraId;
        dados.leituras.push({
          id: novoId,
          setor: params[0],
          umidade_solo: params[1],
          temperatura: params[2],
          distancia_tanque: params[3],
          status_bomba: params[4],
          data_hora: params[5]
        });
        salvarDados(dados);
        return cb && cb.call({ lastID: novoId }, null);
      }
      if (sql.includes('DELETE FROM leituras')) {
        const antes = dados.leituras.length;
        dados.leituras = dados.leituras.filter((item) => Number(item.id) !== Number(params[0]));
        const changes = antes - dados.leituras.length;
        salvarDados(dados);
        return cb && cb.call({ changes }, null);
      }
      if (sql.includes('INSERT INTO irrigacoes')) {
        dados.lastIrrigacaoId += 1;
        const novoId = dados.lastIrrigacaoId;
        dados.irrigacoes.push({
          id: novoId,
          setor: params[0],
          modo: params[1],
          duracao_seg: params[2],
          responsavel: params[3],
          observacao: params[4],
          data_hora: params[5]
        });
        salvarDados(dados);
        return cb && cb.call({ lastID: novoId }, null);
      }
      cb && cb.call({ changes: 0 }, null);
    }
  };
}

let db;

if (process.env.VERCEL) {
  db = criarBancoMemoria();
} else {
  try {
    const sqlite3 = require('sqlite3').verbose();
    db = new sqlite3.Database('./verdetech.db');

    db.serialize(() => {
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
  } catch (err) {
    db = criarBancoMemoria();
  }
}

module.exports = db;