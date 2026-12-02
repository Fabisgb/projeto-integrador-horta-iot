import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../services/api';

const SETORES_PADRAO = [
  'Canteiro 01 - Hortaliças',
  'Canteiro 02 - Temperos',
  'Canteiro 03 - Mudas',
  'Estufa Comunitária'
];

export default function Telemetria({ aoAtualizarDados }) {
  const [leituras, setLeituras] = useState([]);
  const [busca, setBusca] = useState('');
  const [mensagem, setMensagem] = useState({ tipo: '', texto: '' });

  const [form, setForm] = useState({
    setor: 'Canteiro 01 - Hortaliças',
    umidade_solo: '',
    temperatura: '',
    distancia_tanque: ''
  });

  const carregarLeituras = async () => {
    try {
      const resp = await fetch(`${API_BASE_URL}/leituras`);
      const dados = await resp.json();
      setLeituras(dados);
    } catch (err) {
      setMensagem({ tipo: 'error', texto: 'Erro ao carregar telemetria dos sensores.' });
    }
  };

  useEffect(() => {
    carregarLeituras();
  }, []);

  const aplicarCenario = (umidade, temp, distancia) => {
    setForm({
      ...form,
      umidade_solo: String(umidade),
      temperatura: String(temp),
      distancia_tanque: String(distancia)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensagem({ tipo: '', texto: '' });

    if (form.umidade_solo === '' || form.temperatura === '' || form.distancia_tanque === '') {
      setMensagem({ tipo: 'error', texto: 'Preencha umidade do solo, temperatura e distância do reservatório.' });
      return;
    }

    try {
      const resp = await fetch(`${API_BASE_URL}/leituras`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          setor: form.setor,
          umidade_solo: Number(form.umidade_solo),
          temperatura: Number(form.temperatura),
          distancia_tanque: Number(form.distancia_tanque)
        })
      });
      const dados = await resp.json();

      if (!resp.ok) {
        setMensagem({ tipo: 'error', texto: dados.erro || 'Erro ao registrar leitura.' });
        return;
      }

      setMensagem({ tipo: 'success', texto: dados.mensagem });
      setForm({ ...form, umidade_solo: '', temperatura: '', distancia_tanque: '' });
      carregarLeituras();
      if (aoAtualizarDados) aoAtualizarDados();
    } catch (err) {
      setMensagem({ tipo: 'error', texto: 'Falha de comunicação com o servidor.' });
    }
  };

  const excluirLeitura = async (id) => {
    if (!window.confirm('Deseja realmente remover este registro de telemetria?')) return;
    try {
      const resp = await fetch(`${API_BASE_URL}/leituras/${id}`, { method: 'DELETE' });
      const dados = await resp.json();
      if (resp.ok) {
        setMensagem({ tipo: 'success', texto: dados.mensagem });
        carregarLeituras();
        if (aoAtualizarDados) aoAtualizarDados();
      }
    } catch (err) {
      setMensagem({ tipo: 'error', texto: 'Erro ao remover registro.' });
    }
  };

  // Obtém a leitura mais recente de cada um dos 4 setores da horta
  const statusPorSetor = SETORES_PADRAO.map((nomeSetor) => {
    const ultima = leituras.find((l) => l.setor === nomeSetor);
    return {
      setor: nomeSetor,
      dados: ultima || null
    };
  });

  const leiturasFiltradas = leituras.filter(
    (l) =>
      l.setor.toLowerCase().includes(busca.toLowerCase()) ||
      l.status_bomba.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div>
      {/* Painel Visual em Tempo Real por Canteiro */}
      <div className="card">
        <div className="card-header">
          <h2>Status em Tempo Real dos Canteiros</h2>
          <small style={{ color: '#64748b', fontWeight: 600 }}>
            Regra Lógica AND: Umidade &lt; 50% + Tanque ≤ 25 cm
          </small>
        </div>

        <div className="sectors-grid">
          {statusPorSetor.map(({ setor, dados }) => {
            const irrigando = dados?.status_bomba === 'IRRIGANDO';
            const umidade = dados ? Number(dados.umidade_solo) : 0;

            return (
              <div
                key={setor}
                className={`sector-tile ${irrigando ? 'active-irrigation' : ''}`}
              >
                <div className="sector-header">
                  <span className="sector-title">{setor}</span>
                  {dados ? (
                    <span className={`badge ${irrigando ? 'badge-active' : 'badge-standby'}`}>
                      {irrigando && <span className="live-dot" />}
                      {dados.status_bomba}
                    </span>
                  ) : (
                    <span className="badge badge-standby">SEM DADOS</span>
                  )}
                </div>

                {dados ? (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem' }}>
                      <span style={{ color: '#475569', fontWeight: 600 }}>Umidade do Solo</span>
                      <strong style={{ color: umidade < 50 ? '#dc2626' : '#059669' }}>{umidade}%</strong>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.min(umidade, 100)}%`,
                          backgroundColor: umidade < 50 ? '#ef4444' : '#10b981'
                        }}
                      />
                    </div>
                    <div className="sector-metrics">
                      <span>🌡️ {dados.temperatura} °C</span>
                      <span>🛢️ Tanque: {dados.distancia_tanque} cm</span>
                    </div>
                  </>
                ) : (
                  <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
                    Aguardando primeira telemetria deste setor.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Formulário de Simulação */}
      <div className="card">
        <div className="card-header">
          <h2>Simular / Registrar Leitura dos Sensores (IoT)</h2>
        </div>

        <div className="scenarios-bar">
          <span className="scenarios-label">⚡ Simulação Rápida:</span>
          <button
            type="button"
            className="btn-scenario"
            onClick={() => aplicarCenario(32, 28.4, 10)}
          >
            🌱 Solo Seco + Tanque Cheio (Ativa Bomba)
          </button>
          <button
            type="button"
            className="btn-scenario"
            onClick={() => aplicarCenario(68, 24.5, 12)}
          >
            💧 Solo Úmido (Economia de Água)
          </button>
          <button
            type="button"
            className="btn-scenario"
            onClick={() => aplicarCenario(29, 30.1, 32)}
          >
            ⚠️ Tanque Crítico (Bloqueio AND)
          </button>
        </div>

        {mensagem.texto && (
          <div className={`alert ${mensagem.tipo === 'success' ? 'alert-success' : 'alert-error'}`}>
            {mensagem.texto}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Setor / Canteiro *</label>
              <select
                value={form.setor}
                onChange={(e) => setForm({ ...form, setor: e.target.value })}
              >
                {SETORES_PADRAO.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Umidade do Solo (%) *</label>
              <input
                type="number"
                min="0"
                max="100"
                value={form.umidade_solo}
                onChange={(e) => setForm({ ...form, umidade_solo: e.target.value })}
                placeholder="Ex: 35 (< 50% ativa irrigação)"
              />
            </div>

            <div className="form-group">
              <label>Temperatura Ambiente (°C) *</label>
              <input
                type="number"
                step="0.1"
                value={form.temperatura}
                onChange={(e) => setForm({ ...form, temperatura: e.target.value })}
                placeholder="Ex: 26.5"
              />
            </div>

            <div className="form-group">
              <label>Distância Sensor Ultrassônico Tanque (cm) *</label>
              <input
                type="number"
                min="1"
                max="100"
                value={form.distancia_tanque}
                onChange={(e) => setForm({ ...form, distancia_tanque: e.target.value })}
                placeholder="Ex: 12 (<= 25 cm = tanque OK)"
              />
            </div>
          </div>

          <div className="btn-group">
            <button type="submit" className="btn btn-primary">
              Enviar Telemetria (Avaliar Lógica AND)
            </button>
          </div>
        </form>
      </div>

      {/* Histórico Tabular */}
      <div className="card">
        <div className="card-header">
          <h2>Histórico Completo de Leituras ({leiturasFiltradas.length})</h2>
        </div>

        <div className="search-bar">
          <input
            type="text"
            placeholder="Filtrar por setor ou status da bomba (IRRIGANDO / EM ESPERA)..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Data / Hora</th>
                <th>Setor</th>
                <th>Umidade Solo</th>
                <th>Temperatura</th>
                <th>Nível Tanque</th>
                <th>Status Bomba (AND)</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {leiturasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan="7">Nenhuma leitura encontrada.</td>
                </tr>
              ) : (
                leiturasFiltradas.map((l) => {
                  const tanqueCritico = Number(l.distancia_tanque) > 25;
                  return (
                    <tr key={l.id}>
                      <td><small>{l.data_hora}</small></td>
                      <td><strong>{l.setor}</strong></td>
                      <td>
                        <span className={`badge ${Number(l.umidade_solo) < 50 ? 'badge-low' : 'badge-active'}`}>
                          {l.umidade_solo}%
                        </span>
                      </td>
                      <td>{l.temperatura} °C</td>
                      <td>
                        <span className={`badge ${tanqueCritico ? 'badge-low' : 'badge-standby'}`}>
                          {l.distancia_tanque} cm {tanqueCritico ? '(Baixo!)' : '(OK)'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${l.status_bomba === 'IRRIGANDO' ? 'badge-active' : 'badge-standby'}`}>
                          {l.status_bomba === 'IRRIGANDO' && <span className="live-dot" />}
                          {l.status_bomba}
                        </span>
                      </td>
                      <td>
                        <button className="btn btn-danger" onClick={() => excluirLeitura(l.id)}>
                          Excluir
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}