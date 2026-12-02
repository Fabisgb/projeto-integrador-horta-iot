import React, { useState, useEffect } from 'react';
import Login from './pages/Login';
import Telemetria from './pages/Telemetria';
import Irrigacoes from './pages/Irrigacoes';
import { API_BASE_URL } from './services/api';

export default function App() {
  const [usuario, setUsuario] = useState(() => {
    const salvo = sessionStorage.getItem('verdetech_usuario');
    return salvo ? JSON.parse(salvo) : null;
  });
  const [abaAtiva, setAbaAtiva] = useState('telemetria');
  const [leituras, setLeituras] = useState([]);

  const carregarResumo = async () => {
    try {
      const resp = await fetch(`${API_BASE_URL}/leituras`);
      if (resp.ok) {
        const dados = await resp.json();
        setLeituras(dados);
      }
    } catch (err) {
      console.error('Erro ao buscar resumo de telemetria:', err);
    }
  };

  useEffect(() => {
    if (usuario) {
      carregarResumo();
    }
  }, [usuario]);

  const handleLogin = (dadosUsuario) => {
    sessionStorage.setItem('verdetech_usuario', JSON.stringify(dadosUsuario));
    setUsuario(dadosUsuario);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('verdetech_usuario');
    setUsuario(null);
  };

  const exportarRelatorioCSV = () => {
    if (leituras.length === 0) {
      alert('Não há leituras de sensores registradas para exportar.');
      return;
    }

    const cabecalho = 'ID;Data_Hora;Setor;Umidade_Solo_%;Temperatura_C;Distancia_Tanque_cm;Status_Bomba\n';
    const linhas = leituras
      .map(
        (l) =>
          `${l.id};"${l.data_hora}";"${l.setor}";${l.umidade_solo};${l.temperatura};${l.distancia_tanque};"${l.status_bomba}"`
      )
      .join('\n');

    const blob = new Blob(['\uFEFF' + cabecalho + linhas], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `relatorio_verdetech_iot_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!usuario) {
    return <Login aoLogar={handleLogin} />;
  }

  const totalLeituras = leituras.length;
  const umidadeMedia =
    totalLeituras > 0
      ? Math.round(leituras.reduce((acc, item) => acc + Number(item.umidade_solo), 0) / totalLeituras)
      : 0;
  const tempMedia =
    totalLeituras > 0
      ? (leituras.reduce((acc, item) => acc + Number(item.temperatura), 0) / totalLeituras).toFixed(1)
      : '0.0';
  const bombasAtivas = leituras.filter((l) => l.status_bomba === 'IRRIGANDO').length;
  const alertasTanque = leituras.filter((l) => Number(l.distancia_tanque) > 25).length;

  return (
    <div>
      <header className="navbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div className="brand-badge">
            <svg width="28" height="28" viewBox="0 0 48 48" fill="none">
              <path
                d="M24 42V22M24 22C24 13 32 8 40 8C40 16 35 22 24 22ZM24 28C24 20 16 15 8 15C8 23 13 28 24 28Z"
                stroke="#a7f3d0"
                strokeWidth="3.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="24" cy="10" r="3" fill="#ffffff" />
            </svg>
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, lineHeight: 1.15 }}>
              VerdeTech <span style={{ fontWeight: 400, color: '#a7f3d0' }}>IoT</span>
            </h1>
            <small style={{ color: '#d1fae5', fontSize: '0.82rem' }}>
              {usuario.nome} • {usuario.cargo}
            </small>
          </div>
        </div>

        <nav className="nav-buttons">
          <button
            className={`nav-btn ${abaAtiva === 'telemetria' ? 'active' : ''}`}
            onClick={() => setAbaAtiva('telemetria')}
          >
            📡 Telemetria & Sensores
          </button>
          <button
            className={`nav-btn ${abaAtiva === 'irrigacoes' ? 'active' : ''}`}
            onClick={() => setAbaAtiva('irrigacoes')}
          >
            💧 Acionamento & Irrigação
          </button>
          <button className="nav-btn" onClick={exportarRelatorioCSV}>
            📊 Exportar CSV
          </button>
          <button className="nav-btn nav-btn-logout" onClick={handleLogout}>
            Sair
          </button>
        </nav>
      </header>

      <main className="container">
        <section className="dashboard-cards">
          <div className="stat-card">
            <div className="stat-top">
              <div>
                <span className="stat-label">Umidade Média do Solo</span>
                <h2>{umidadeMedia}%</h2>
              </div>
              <div className="stat-icon green">🌱</div>
            </div>
            <span className="stat-sub">Faixa ideal: 50% a 75%</span>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.min(umidadeMedia, 100)}%`,
                  backgroundColor: umidadeMedia < 50 ? '#ef4444' : '#10b981'
                }}
              />
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <div>
                <span className="stat-label">Temperatura Ambiente</span>
                <h2>{tempMedia} °C</h2>
              </div>
              <div className="stat-icon blue">🌡️</div>
            </div>
            <span className="stat-sub">Sensor TMP36 / Microclima</span>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <div>
                <span className="stat-label">Registros Irrigando (AND)</span>
                <h2>{bombasAtivas}</h2>
              </div>
              <div className="stat-icon emerald">💦</div>
            </div>
            <span className="stat-sub">Solo seco + Reservatório OK</span>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <div>
                <span className="stat-label">Alertas de Reservatório</span>
                <h2 style={{ color: alertasTanque > 0 ? '#dc2626' : '#0f172a' }}>{alertasTanque}</h2>
              </div>
              <div className={`stat-icon ${alertasTanque > 0 ? 'red' : 'blue'}`}>🛢️</div>
            </div>
            <span className="stat-sub">
              {alertasTanque > 0 ? 'Nível crítico (> 25 cm)' : 'Nível de água adequado'}
            </span>
          </div>
        </section>

        {abaAtiva === 'telemetria' ? (
          <Telemetria aoAtualizarDados={carregarResumo} />
        ) : (
          <Irrigacoes usuarioLogado={usuario} />
        )}
      </main>
    </div>
  );
}