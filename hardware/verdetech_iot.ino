// =========================================================================
// PROJETO: VerdeTech IoT - Sistema Inteligente de Irrigação Urbana
// PLACA: Arduino Uno R3 (Simulação Tinkercad Circuits)
// LÓGICA: Porta Lógica AND (Irriga apenas se Solo Seco E Tanque OK)
// =========================================================================

// Definição dos pinos dos sensores e atuador
const int PINO_UMIDADE = A0;     // Sensor de umidade do solo (analógico)
const int PINO_TEMP    = A1;     // Sensor de temperatura TMP36
const int PINO_TRIG    = 9;      // Sensor ultrassônico HC-SR04 (Trigger)
const int PINO_ECHO    = 10;     // Sensor ultrassônico HC-SR04 (Echo)
const int PINO_BOMBA   = 7;      // Saída para Relé / Mini Bomba CC

// Parâmetros de controle da horta
const int LIMITE_UMIDADE_MIN   = 50; // Irriga se a umidade estiver abaixo de 50%
const int DISTANCIA_MAX_TANQUE = 35; // Tanque adequado se lâmina <= 35 cm

void setup() {
  Serial.begin(9600); // Inicia comunicação serial para monitoramento

  pinMode(PINO_TRIG, OUTPUT);
  pinMode(PINO_ECHO, INPUT);
  pinMode(PINO_BOMBA, OUTPUT);
  pinMode(LED_BUILTIN, OUTPUT); // LED interno da placa espelha a bomba

  Serial.println("=== Sistema VerdeTech IoT Inicializado ===");
}

// Função auxiliar para medir a distância até a superfície da água
int lerDistanciaTanque() {
  digitalWrite(PINO_TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(PINO_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PINO_TRIG, LOW);

  long duracao = pulseIn(PINO_ECHO, HIGH);
  int distanciaCm = duracao * 0.034 / 2;
  return distanciaCm;
}

void loop() {
  // 1. Leitura e conversão da umidade do solo (0% a 100%)
  int leituraUmidade = analogRead(PINO_UMIDADE);
  int umidadePercent = constrain(map(leituraUmidade, 0, 876, 0, 100), 0, 100);

  // 2. Leitura e conversão da temperatura ambiente (Sensor TMP36)
  int leituraTemp = analogRead(PINO_TEMP);
  float tensao = leituraTemp * (5.0 / 1024.0);
  float temperaturaC = (tensao - 0.5) * 100.0;

  // 3. Leitura do nível do reservatório (HC-SR04)
  int distanciaTanque = lerDistanciaTanque();

  // 4. Trava de Segurança — Porta Lógica AND
  bool soloSeco = (umidadePercent < LIMITE_UMIDADE_MIN);
  bool tanqueOk = (distanciaTanque <= DISTANCIA_MAX_TANQUE);
  bool acionarBomba = (soloSeco && tanqueOk);

  if (acionarBomba) {
    digitalWrite(PINO_BOMBA, HIGH);
    digitalWrite(LED_BUILTIN, HIGH);
  } else {
    digitalWrite(PINO_BOMBA, LOW);
    digitalWrite(LED_BUILTIN, LOW);
  }

  // 5. Saída de telemetria no Monitor Serial
  Serial.print("Setor: Canteiro 01 | Umidade: ");
  Serial.print(umidadePercent);
  Serial.print("% | Temp: ");
  Serial.print(temperaturaC, 1);
  Serial.print(" C | Nivel Tanque (dist): ");
  Serial.print(distanciaTanque);
  Serial.print(" cm | Bomba: ");
  Serial.println(acionarBomba ? "IRRIGANDO" : "EM ESPERA");

  delay(2000);
}