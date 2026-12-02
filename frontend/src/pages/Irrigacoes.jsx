import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../services/api';

const SETORES_PADRAO = [
  'Canteiro 01 - Hortaliças',
  'Canteiro 02 - Temperos',
  'Canteiro 03 - Mudas',
  'Estufa Comunitária'
];

export default function Irrigacoes({ usuarioLogado }) {
  const [historico, setHistorico] = useState([]);
  const [mensagem, setMensagem] = useState({ tipo: '', texto: '' });

  const [form, setForm] = useState({
    setor: 'Canteiro 01 - Hortaliças',
    modo: 'AUTOMÁTICA (Sensor AND)',
    duracao_seg: '15',
    observacao: ''
  });

  const carregarHistorico = async () => {
    try {
      const resp = await fetch(`${API_BASE_URL}/irrigacoes`);
      const dados = await resp.json();
      setHistorico(dados);
    } catch (err) {
      setMensagem({ tipo: 'error', texto: 'Erro ao carregar histórico de irrigações.' });
    }
  };

  useEffect(() => {
    carregarHistorico();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensagem({ tipo: '', texto: '' });

    if (!form.setor || !form.duracao_seg || Number(form.duracao_seg) <= 0 || !form.observacao.trim()) {
      setMensagem({ tipo: 'error', texto: 'Preencha a duração em segundos e a observação.' });
      return;
    }

    try {
      const resp = await fetch(`${API_BASE_URL}/irrigacoes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          setor: form.setor,
          modo: form.modo,
          duracao_seg: Number(form.duracao_seg),
          responsavel: usuarioLogado?.nome || 'Gestor VerdeTech',
          observacao: form.observacao
        })
      });
      const dados = await resp.json();

      if (!resp.ok) {
        setMensagem({ tipo: 'error', texto: dados.erro || 'Erro ao registrar acionamento.' });
        return;
      }

      setMensagem({ tipo: 'success', texto: dados.mensagem });
      setForm({ ...form, observacao: '' });
      carregarHistorico();
    } catch (err) {
      setMensagem({ tipo: 'error', texto: 'Falha de comunicação com o servidor.' });
    }
  };

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2>Acionamento e Registro de Irrigação</h2>
        </div>

        {mensagem.texto && (
          <div className={`alert ${mensagem.tipo === 'success' ? 'alert-success' : 'alert-error'}`}>
            {mensagem.texto}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Setor da Horta *</label>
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
              <label>Modo de Operação *</label>
              <select
                value={form.modo}
                onChange={(e) => setForm({ ...form, modo: e.target.value })}
              >
                <option value="AUTOMÁTICA (Sensor AND)">🤖 Automática (Gatilho Sensor AND)</option>
                <option value="MANUAL (Painel Web)">🖐️ Manual (Acionamento Remoto)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Duração da Válvula (segundos) *</label>
              <input
                type="number"
                min="1"
                max="300"
                value={form.duracao_seg}
                onChange={(e) => setForm({ ...form, duracao_seg: e.target.value })}
                placeholder="Ex: 15"
              />
            </div>

            <div className="form-group">
              <label>Motivo / Observação *</label>
              <input
                type="text"
                value={form.observacao}
                onChange={(e) => setForm({ ...form, observacao: e.target.value })}
                placeholder="Ex: Solo seco (36%) com reservatório em 80%"
              />
            </div>
          </div>

          <div className="btn-group">
            <button type="submit" className="btn btn-primary">
              Registrar Acionamento
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Log de Auditoria de Irrigações ({historico.length})</h2>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Data / Hora</th>
                <th>Setor</th>
                <th>Modo</th>
                <th>Duração</th>
                <th>Observação</th>
                <th>Responsável</th>
              </tr>
            </thead>
            <tbody>
              {historico.length === 0 ? (
                <tr>
                  <td colSpan="6">Nenhuma irrigação registrada até o momento.</td>
                </tr>
              ) : (
                historico.map((item) => (
                  <tr key={item.id}>
                    <td><small>{item.data_hora}</small></td>
                    <td><strong>{item.setor}</strong></td>
                    <td>
                      <span className={`badge ${item.modo.includes('AUTOMÁTICA') ? 'badge-active' : 'badge-standby'}`}>
                        {item.modo}
                      </span>
                    </td>
                    <td><strong>{item.duracao_seg} s</strong></td>
                    <td>{item.observacao}</td>
                    <td>{item.responsavel}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}