import React, { useState } from 'react';
import { API_BASE_URL } from '../services/api';

export default function Login({ aoLogar }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const preencherDadosTeste = () => {
    setEmail('admin@verdetech.com.br');
    setSenha('verde2026');
    setErro('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      const resp = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha })
      });
      const dados = await resp.json();

      if (!resp.ok) {
        setErro(dados.erro || 'Falha na autenticação.');
        setCarregando(false);
        return;
      }

      aoLogar(dados.usuario);
    } catch (err) {
      setErro('Não foi possível conectar ao servidor backend (porta 3001).');
      setCarregando(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #064e3b 0%, #059669 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem'
      }}
    >
      <div
        style={{
          background: 'white',
          width: '100%',
          maxWidth: '430px',
          borderRadius: '16px',
          padding: '2.25rem',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.25)'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div
            style={{
              display: 'inline-flex',
              background: '#ecfdf5',
              padding: '12px',
              borderRadius: '14px',
              marginBottom: '0.75rem',
              border: '1px solid #a7f3d0'
            }}
          >
            <svg width="42" height="42" viewBox="0 0 48 48" fill="none">
              <path
                d="M24 42V22M24 22C24 13 32 8 40 8C40 16 35 22 24 22ZM24 28C24 20 16 15 8 15C8 23 13 28 24 28Z"
                stroke="#059669"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="24" cy="10" r="3" fill="#10b981" />
            </svg>
          </div>
          <h1 style={{ fontSize: '1.5rem', color: '#0f172a', margin: 0 }}>
            VerdeTech <span style={{ fontWeight: 400, color: '#059669' }}>IoT</span>
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.3rem' }}>
            Monitoramento Inteligente de Horta Urbana
          </p>
        </div>

        {erro && <div className="alert alert-error">{erro}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: '1rem' }}>
            <label>E-mail Institucional</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@verdetech.com.br"
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: '1.4rem' }}>
            <label>Senha de Acesso</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.8rem', fontSize: '1rem' }}
            disabled={carregando}
          >
            {carregando ? 'Autenticando...' : 'Entrar no Painel'}
          </button>
        </form>

        <div
          style={{
            marginTop: '1.5rem',
            padding: '1rem',
            backgroundColor: '#f8fafc',
            border: '1px dashed #94a3b8',
            borderRadius: '10px',
            fontSize: '0.84rem',
            color: '#334155'
          }}
        >
          <div style={{ fontWeight: 700, color: '#065f46', marginBottom: '0.35rem' }}>
            🔑 Credenciais para Avaliação / Teste:
          </div>
          <div>
            <strong>Login:</strong> admin@verdetech.com.br
          </div>
          <div>
            <strong>Senha:</strong> verde2026
          </div>
          <button
            type="button"
            onClick={preencherDadosTeste}
            style={{
              marginTop: '0.6rem',
              background: '#d1fae5',
              color: '#065f46',
              border: 'none',
              padding: '0.35rem 0.75rem',
              borderRadius: '6px',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Preencher automaticamente
          </button>
        </div>
      </div>
    </div>
  );
}