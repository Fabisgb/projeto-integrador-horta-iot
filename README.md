# 🌱 VerdeTech IoT — Sistema Inteligente de Irrigação e Monitoramento

Projeto Integrador (Bacharelado em Ciência da Computação — Gran Faculdade) focado na automação sustentável de hortas urbanas comunitárias.

## 🔗 Links do Projeto
- **Repositório GitHub:** https://github.com/Fabisgb/projeto-integrador-horta-iot
- **Frontend (Vercel):** *(inserir após deploy)*
- **Backend API (Abasthan):** *(inserir após deploy)*

## 🏗️ Arquitetura da Solução
1. **Firmware / Simulação IoT (`firmware/horta_iot.ino`):** Lógica embarcada em C++ para Arduino Uno R3 (Tinkercad Circuits) com controle via porta lógica **AND** (irriga apenas se umidade do solo < 50% **E** reservatório com nível adequado).
2. **Backend (`backend/`):** API REST em Node.js, Express e SQLite3 (`verdetech.db`).
3. **Frontend (`frontend/`):** Dashboard responsivo em React + Vite com monitoramento em tempo real por setor, histórico de acionamentos e exportação de relatórios CSV.

## 🔑 Credenciais de Demonstração
- **E-mail:** `admin@verdetech.com.br`
- **Senha:** `verde2026`