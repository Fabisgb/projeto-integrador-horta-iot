# 🌱 VerdeTech IoT — Sistema Inteligente de Irrigação Urbana

![Status](https://img.shields.io/badge/Status-Conclu%C3%ADdo-2EA44F?style=for-the-badge)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)
![Arduino](https://img.shields.io/badge/Arduino_C++-00979D?style=for-the-badge&logo=arduino&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

Sistema **Full Stack + IoT** desenvolvido para monitoramento ambiental e automação inteligente da irrigação em hortas urbanas comunitárias. A solução integra telemetria de sensores embarcados (**Arduino Uno R3** em C++) a uma **API RESTful** e um **Dashboard Web** responsivo em tempo real, otimizando o consumo hídrico e protegendo a bomba contra funcionamento a seco.

---

## 🔗 Links de Acesso e Demonstração

- **Dashboard Web (Frontend):** [Acessar Aplicação na Vercel](https://projeto-integrador-horta-iot-jj91.vercel.app)
- **API RESTful (Backend):** [Acessar Servidor na Vercel](https://projeto-integrador-horta-iot.vercel.app)
- **Simulação Interativa (Hardware):** [Abrir Circuito no Tinkercad Circuits](https://www.tinkercad.com/things/jKGeHpYnuuO-verdetech-iot)

> **Credenciais de Acesso ao Painel:**  
> **E-mail:** `admin@verdetech.com.br` | **Senha:** `verde2026`

---

## 🧠 Arquitetura e Lógica de Segurança (Porta Lógica `AND`)

```mermaid
flowchart LR
    A["🔌 Sensores Arduino Uno (C++)<br/>Umidade (A0) • Temp. (A1) • Nível (D9/D10)"] -->|Telemetria & Trava AND| B["⚙️ API RESTful (Vercel)<br/>Node.js + Express"]
    B <-->|Persistência SQL| C[("🗄️ Banco de Dados<br/>SQLite3")]
    B -->|JSON em Tempo Real| D["💻 Dashboard Web (Vercel)<br/>React + Vite"]
```

O sistema opera com uma trava de segurança embarcada — replicada na regra de negócio do backend — para evitar desperdício de água e danos mecânicos ao atuador:

1. **Verificação do Solo (`Umidade < 50%`):** O sensor identifica que o substrato do canteiro está seco e necessita de irrigação.
2. **Verificação do Reservatório (`Distância ≤ 35 cm`):** O sensor ultrassônico confirma que há lâmina d'água suficiente no tanque.
3. **Acionamento Seguro (`Solo Seco AND Tanque OK`):** A bomba só é acionada quando **ambas** as condições são atendidas simultaneamente. Caso o reservatório entre em nível crítico, o sistema bloqueia a irrigação automaticamente e dispara um alerta no dashboard.

---

## 🔌 Simulação do Circuito (Hardware)

O protótipo eletrônico foi modelado e validado no **Tinkercad Circuits** utilizando um **Arduino Uno R3** programado em **C++**. A simulação contempla:

- **Monitoramento Ambiental e de Solo:** Leitura contínua da umidade do solo (`A0`) e da temperatura ambiente via sensor **TMP36** (`A1`).
- **Controle de Reservatório (Trava Lógica `AND`):** Medição da lâmina d'água com sensor ultrassônico **HC-SR04** (`D9` e `D10`), bloqueando o acionamento caso o tanque esteja vazio.
- **Atuação e Proteção:** Acionamento automático do **Motor CC** (minibomba de irrigação no pino `D7`) protegido por **resistor de 100 Ω**, com sinalização visual no `LED_BUILTIN` da placa e telemetria via **Monitor Serial** (`9600 bps`).

- **[Testar simulação interativa no Tinkercad](https://www.tinkercad.com/things/jKGeHpYnuuO-verdetech-iot)**
- **[Ver código-fonte embarcado (`verdetech_iot.ino`)](./hardware/verdetech_iot.ino)**

### Mapa de Pinagem (Arduino Uno R3)

| Componente | Tipo | Pino Arduino | Função no Sistema |
| :--- | :--- | :--- | :--- |
| **Sensor de Umidade do Solo** | Entrada Analógica | `A0` | Mede o percentual de umidade do substrato (`0%` a `100%`) |
| **Sensor de Temperatura TMP36** | Entrada Analógica | `A1` | Monitora o microclima e a temperatura ambiente (`°C`) |
| **Sensor Ultrassônico HC-SR04** | Digital (`TRIG` / `ECHO`) | `D9` / `D10` | Calcula a distância até a lâmina d'água do reservatório (`cm`) |
| **Motor CC (Minibomba) + Resistor 100 Ω** | Saída Digital | `D7` | Executa a irrigação com proteção contra sobrecorrente |
| **LED Integrado (`LED_BUILTIN`)** | Saída Digital | `D13` | Espelha visualmente o estado ativo da bomba na placa |

- **[Testar simulação interativa no Tinkercad](https://www.tinkercad.com/things/jKGeHpYnuuO-verdetech-iot)**

---

## 🛠️ Stack Tecnológica

- **Frontend:** React.js, Vite, JavaScript (ES6+), CSS3 Responsivo
- **Backend:** Node.js, Express, SQLite3 (API RESTful & Persistência de Telemetria)
- **Hardware & Embarcados:** Arduino Uno R3, C++, Tinkercad Circuits
- **Cloud & DevOps:** Vercel (Deploy contínuo via GitHub CI/CD)

---

## ✨ Funcionalidades do Dashboard Web

- **Telemetria em Tempo Real:** Cartões de indicadores com umidade média do solo, temperatura ambiente, canteiros irrigando e alertas de reservatório.
- **Simulador Rápido de Cenários IoT:** Controles interativos na interface para testar *Solo Seco + Tanque Cheio* (ativa irrigação), *Solo Úmido* (economia hídrica) e *Tanque Crítico* (bloqueio lógico `AND`).
- **Exportação de Relatórios:** Geração e download instantâneo do histórico de leituras em formato **CSV**.

---

## 🚀 Como Executar o Projeto Localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) (v18 ou superior)
- [Git](https://git-scm.com/)

### Passo a passo

```bash
# 1. Clonar este repositório
git clone https://github.com/Fabisgb/projeto-integrador-horta-iot.git

# 2. Acessar o diretório do projeto
cd projeto-integrador-horta-iot

# 3. Instalar as dependências
npm install

# 4. Iniciar o servidor de desenvolvimento
npm run dev
```

*(Caso o projeto possua pastas separadas para `frontend` e `backend`, acesse cada diretório individualmente e execute `npm install` seguido de `npm run dev` ou `npm start`.)*

---

## 👩‍💻 Autoria

Desenvolvido por **Fabiana Silva Guimarães**  
Graduanda em **Bacharelado em Ciência da Computação** — Gran Faculdade

- **GitHub:** [@Fabisgb](https://github.com/Fabisgb)
- **Portfólio:** [fabisgb.github.io/meu-portfolio](https://fabisgb.github.io/meu-portfolio/)
