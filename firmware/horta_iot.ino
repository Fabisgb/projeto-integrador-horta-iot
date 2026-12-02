// ============================================================================
// PROJETO: VerdeTech IoT - Sistema Inteligente de Irrigacao para Horta Urbana
// PLATAFORMA: Arduino Uno R3 (Simulacao Tinkercad Circuits)
// DESCRICAO: Monitora umidade do solo, temperatura ambiente e nivel do
//            reservatorio de agua, acionando a bomba apenas com logica AND
//            (solo seco E reservatorio com nivel adequado).
// ============================================================================

// Definicao dos pinos dos sensores e atuadores
const int PINO_UMIDADE_SOLO = A0;   // Sensor de umidade do solo (analogico)
const int PINO_TEMPERATURA  = A1;   // Sensor de temperatura TMP36 (analogico)
const int PINO_TRIG_NIVEL   = 7;    // Pino Trigger do sensor ultrassonico HC-SR04
const int PINO_ECHO_NIVEL   = 6;    // Pino Echo do sensor ultrassonico HC-SR04
const int PINO_BOMBA        = 9;    // Pino do rele / bomba de irrigacao
const int PINO_LED_IRRIG    = 8;    // LED verde: indica irrigacao ativa
const int PINO_LED_ALERTA   = 10;   // LED vermelho: alerta de reservatorio baixo

// Limiares de operacao definidos para a horta comunitaria
const int LIMIAR_SOLO_SECO  = 450;  // Leituras abaixo de 450 indicam solo seco
const int DISTANCIA_MAX_CM  = 25;   // Distancia > 25 cm indica reservatorio vazio

void setup() {
  // Inicializa a comunicacao serial para monitoramento e telemetria
  Serial.begin(9600);

  // Configura os pinos de saida (atuadores e indicadores visuais)
  pinMode(PINO_BOMBA, OUTPUT);
  pinMode(PINO_LED_IRRIG, OUTPUT);
  pinMode(PINO_LED_ALERTA, OUTPUT);

  // Configura os pinos do sensor ultrassonico de nivel
  pinMode(PINO_TRIG_NIVEL, OUTPUT);
  pinMode(PINO_ECHO_NIVEL, INPUT);

  // Garante que a bomba inicie desligada por seguranca
  digitalWrite(PINO_BOMBA, LOW);
  digitalWrite(PINO_LED_IRRIG, LOW);
  digitalWrite(PINO_LED_ALERTA, LOW);

  Serial.println("=== Sistema VerdeTech IoT Inicializado ===");
}

// Funcao auxiliar para medir a distancia (cm) ate a lamina d'agua no tanque
long medirDistanciaReservatorio() {
  digitalWrite(PINO_TRIG_NIVEL, LOW);
  delayMicroseconds(2);
  digitalWrite(PINO_TRIG_NIVEL, HIGH);
  delayMicroseconds(10);
  digitalWrite(PINO_TRIG_NIVEL, LOW);

  long duracao = pulseIn(PINO_ECHO_NIVEL, HIGH);
  long distanciaCm = duracao * 0.034 / 2;
  return distanciaCm;
}

void loop() {
  // 1. Leitura da umidade do solo (0 = muito seco, ~876 = muito umido)
  int leituraSolo = analogRead(PINO_UMIDADE_SOLO);
  int umidadePercentual = map(leituraSolo, 0, 876, 0, 100);
  umidadePercentual = constrain(umidadePercentual, 0, 100);

  // 2. Leitura da temperatura ambiente via sensor TMP36
  int leituraTemp = analogRead(PINO_TEMPERATURA);
  float tensao = leituraTemp * (5.0 / 1023.0);
  float temperaturaC = (tensao - 0.5) * 100.0;

  // 3. Leitura do nivel do reservatorio de agua
  long distanciaAgua = medirDistanciaReservatorio();

  // Avaliacao das condicoes logicas
  bool soloPrecisaAgua = (leituraSolo < LIMIAR_SOLO_SECO);
  bool reservatorioOk  = (distanciaAgua <= DISTANCIA_MAX_CM);

  // Alerta visual caso o nivel de agua esteja critico
  if (!reservatorioOk) {
    digitalWrite(PINO_LED_ALERTA, HIGH);
  } else {
    digitalWrite(PINO_LED_ALERTA, LOW);
  }

  // 4. Logica de controle AND: irriga somente se solo seco E reservatorio OK
  if (soloPrecisaAgua && reservatorioOk) {
    digitalWrite(PINO_BOMBA, HIGH);
    digitalWrite(PINO_LED_IRRIG, HIGH);
    Serial.print("[IRRIGANDO] ");
  } else {
    digitalWrite(PINO_BOMBA, LOW);
    digitalWrite(PINO_LED_IRRIG, LOW);
    Serial.print("[EM ESPERA] ");
  }

  // Exibe os dados formatados no Monitor Serial
  Serial.print("Umidade Solo: ");
  Serial.print(umidadePercentual);
  Serial.print("% | Temp: ");
  Serial.print(temperaturaC, 1);
  Serial.print(" C | Nivel Tanque (dist): ");
  Serial.print(distanciaAgua);
  Serial.println(" cm");

  delay(2000); // Aguarda 2 segundos para a proxima leitura
}