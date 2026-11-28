import { DiyBlueprint } from '../types/iot';
import { sortDiyBlueprintsByLevel } from '../utils/projectHelpers';

const RAW_DIY_BLUEPRINTS: DiyBlueprint[] = [
  {
    id: 'diy-blink-smart-alert',
    title: 'Essential LED & Button Hardware Interrupt Bench',
    difficulty: 'Essential',
    category: 'Embedded Basics',
    estimatedHours: 0.5,
    summary: 'Master pull-down/pull-up logic, current-limiting resistors, and hardware interrupts on Arduino UNO R3.',
    youtubeVideoId: 'd8_xXNcGYgo',
    youtubeTitle: 'Arduino Hardware Interrupts & Debounced Push Button Guide',
    mcuId: 'arduino-uno-r3',
    componentIds: [
      { id: 'led-5mm-cobalt', qty: 1 },
      { id: 'resistor-220', qty: 1 },
      { id: 'push-button', qty: 1 },
    ],
    steps: [
      { title: '1. Series Resistor Protection', detail: 'Place the 220Ω resistor in series between D13 and the LED anode to cap current around 13mA.' },
      { title: '2. Ground Return', detail: 'Connect the LED cathode directly to the UNO R3 GND rail.' },
      { title: '3. Tactile Input Wiring', detail: 'Wire the push button between 5V and D2 (external interrupt INT0) with INPUT_PULLUP or 10kΩ pull-down.' },
      { title: '4. Flash & Verify Interrupt', detail: 'Upload the interrupt-driven toggle sketch and verify zero bounce triggers in Serial Monitor.' },
    ],
    wiringNotes: ['D13 -> 220Ω Resistor -> LED Anode', 'LED Cathode -> GND', '5V -> Push Button -> D2'],
    presetComponents: [
      { instanceId: 'c_res1', componentId: 'resistor-220', x: 520, y: 120 },
      { instanceId: 'c_led1', componentId: 'led-5mm-cobalt', x: 680, y: 120 },
      { instanceId: 'c_btn1', componentId: 'push-button', x: 520, y: 270 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: 'D13', toNode: 'c_res1', toPin: 'P1', color: '#2563eb' },
      { id: 'w2', fromNode: 'c_res1', fromPin: 'P2', toNode: 'c_led1', toPin: 'ANODE', color: '#2563eb' },
      { id: 'w3', fromNode: 'c_led1', fromPin: 'CATHODE', toNode: 'mcu', toPin: 'GND', color: '#1e293b' },
      { id: 'w4', fromNode: 'mcu', fromPin: '5V', toNode: 'c_btn1', toPin: 'IN', color: '#dc2626' },
      { id: 'w5', fromNode: 'c_btn1', fromPin: 'OUT', toNode: 'mcu', toPin: 'D2', color: '#059669' },
    ],
    starterCode: `// Essential Interrupt-Driven LED Control
const int BTN_PIN = 2;
const int LED_PIN = 13;
volatile bool ledState = false;

void handlePress() {
  ledState = !ledState;
}

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  pinMode(BTN_PIN, INPUT);
  attachInterrupt(digitalPinToInterrupt(BTN_PIN), handlePress, RISING);
}

void loop() {
  digitalWrite(LED_PIN, ledState);
  Serial.println(ledState ? "OUTPUT: HIGH" : "OUTPUT: LOW");
  delay(200);
}`,
  },
  {
    id: 'diy-smart-wifi-relay',
    title: 'Essential ESP8266 Smart AC Appliance Switch',
    difficulty: 'Essential',
    category: 'Home Automation',
    estimatedHours: 1,
    summary: 'Minimal-BOM Wi-Fi smart switch controlling an opto-isolated relay via MQTT or local HTTP REST API.',
    youtubeVideoId: 'pFwJBRpAI8w',
    youtubeTitle: 'ESP8266 NodeMCU Wi-Fi Relay Smart Switch Build',
    mcuId: 'esp8266-nodemcu',
    componentIds: [
      { id: 'relay-5v-1ch', qty: 1 },
      { id: 'push-button', qty: 1 },
      { id: 'led-5mm-cobalt', qty: 1 },
      { id: 'resistor-220', qty: 1 },
    ],
    steps: [
      { title: '1. Boot-Safe Pin Selection', detail: 'Avoid GPIO0/GPIO2/GPIO15 for relays to prevent boot-mode lockouts; use D5 (GPIO14) instead.' },
      { title: '2. Local Manual Override', detail: 'Wire a tactile push button on D6 so physical wall control works even if Wi-Fi drops.' },
      { title: '3. Status LED Protection', detail: 'Protect the D4 indicator LED with a 220Ω series resistor to GND.' },
    ],
    wiringNotes: ['Relay IN->D5', 'Override Button->D6', 'D4->220Ω->LED->GND'],
    presetComponents: [
      { instanceId: 'c_relay', componentId: 'relay-5v-1ch', x: 520, y: 90 },
      { instanceId: 'c_btn', componentId: 'push-button', x: 520, y: 220 },
      { instanceId: 'c_res', componentId: 'resistor-220', x: 430, y: 350 },
      { instanceId: 'c_led', componentId: 'led-5mm-cobalt', x: 640, y: 350 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: 'VIN', toNode: 'c_relay', toPin: 'VCC', color: '#dc2626' },
      { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_relay', toPin: 'GND', color: '#1e293b' },
      { id: 'w3', fromNode: 'mcu', fromPin: 'D5', toNode: 'c_relay', toPin: 'IN', color: '#2563eb' },
      { id: 'w4', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_btn', toPin: 'IN', color: '#dc2626' },
      { id: 'w5', fromNode: 'c_btn', fromPin: 'OUT', toNode: 'mcu', toPin: 'D6', color: '#059669' },
      { id: 'w6', fromNode: 'mcu', fromPin: 'D4', toNode: 'c_res', toPin: 'P1', color: '#7c3aed' },
      { id: 'w7', fromNode: 'c_res', fromPin: 'P2', toNode: 'c_led', toPin: 'ANODE', color: '#7c3aed' },
      { id: 'w8', fromNode: 'c_led', fromPin: 'CATHODE', toNode: 'mcu', toPin: 'GND', color: '#1e293b' },
    ],
    starterCode: `// ESP8266 Boot-Safe Smart Switch
const int RELAY = D5, BTN = D6, LED = D4;
bool state = false;
void setup() {
  pinMode(RELAY, OUTPUT);
  pinMode(LED, OUTPUT);
  pinMode(BTN, INPUT);
}
void loop() {
  if (digitalRead(BTN) == HIGH) {
    state = !state;
    digitalWrite(RELAY, state);
    digitalWrite(LED, state);
    delay(250);
  }
}`,
  },
  {
    id: 'diy-solar-power-monitor',
    title: 'Essential Solar Li-Ion Power & Current Telemetry Monitor',
    difficulty: 'Essential',
    category: 'Power Electronics',
    estimatedHours: 2,
    summary: 'Measure real-time battery charge/discharge current and bus wattage over I2C using the INA219 shunt monitor and TP4056.',
    youtubeVideoId: 'kEttqWJrdww',
    youtubeTitle: 'Solar TP4056 Li-Ion Charger & INA219 Power Telemetry',
    mcuId: 'esp32-wroom-32',
    componentIds: [
      { id: 'ina219-current', qty: 1 },
      { id: 'tp4056-charger', qty: 1 },
      { id: 'oled-ssd1306', qty: 1 },
    ],
    steps: [
      { title: '1. High-Side Shunt Placement', detail: 'Route TP4056 OUT+ through INA219 VIN+ -> VIN- into the load rail.' },
      { title: '2. Common Ground Reference', detail: 'Tie TP4056 GND, INA219 GND, and ESP32 GND together.' },
      { title: '3. Shared I2C Diagnostics', detail: 'Display live bus voltage (V) and load current (mA) on SSD1306.' },
    ],
    wiringNotes: ['INA219 & OLED SDA/SCL->GPIO21/22', 'TP4056 IN+->VIN, GND->GND'],
    presetComponents: [
      { instanceId: 'c_ina', componentId: 'ina219-current', x: 520, y: 90 },
      { instanceId: 'c_tp', componentId: 'tp4056-charger', x: 520, y: 230 },
      { instanceId: 'c_oled', componentId: 'oled-ssd1306', x: 520, y: 370 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_ina', toPin: 'VCC', color: '#dc2626' },
      { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_ina', toPin: 'GND', color: '#1e293b' },
      { id: 'w3', fromNode: 'mcu', fromPin: 'GPIO21', toNode: 'c_ina', toPin: 'SDA', color: '#059669' },
      { id: 'w4', fromNode: 'mcu', fromPin: 'GPIO22', toNode: 'c_ina', toPin: 'SCL', color: '#7c3aed' },
      { id: 'w5', fromNode: 'mcu', fromPin: 'VIN', toNode: 'c_tp', toPin: 'IN_5V', color: '#dc2626' },
      { id: 'w6', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_tp', toPin: 'GND', color: '#1e293b' },
      { id: 'w7', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_oled', toPin: 'VCC', color: '#dc2626' },
      { id: 'w8', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_oled', toPin: 'GND', color: '#1e293b' },
      { id: 'w9', fromNode: 'mcu', fromPin: 'GPIO21', toNode: 'c_oled', toPin: 'SDA', color: '#059669' },
      { id: 'w10', fromNode: 'mcu', fromPin: 'GPIO22', toNode: 'c_oled', toPin: 'SCL', color: '#7c3aed' },
    ],
    starterCode: `// INA219 Power Budget Monitor
#include <Wire.h>
#include <Adafruit_INA219.h>
Adafruit_INA219 ina219;

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  ina219.begin();
}
void loop() {
  Serial.printf("Bus: %.2fV | Current: %.1fmA\\n", ina219.getBusVoltage_V(), ina219.getCurrent_mA());
  delay(1000);
}`,
  },
  {
    id: 'diy-smart-irrigation',
    title: 'Automated Plant Irrigation Controller',
    difficulty: 'Easy',
    category: 'Smart Agriculture',
    estimatedHours: 1.5,
    summary: 'Read capacitive soil moisture levels and automatically switch a 5V water pump relay when soil dries below threshold.',
    youtubeVideoId: '-c_KKkio8dA',
    youtubeTitle: 'Automated Soil Moisture Plant Watering System with Relay',
    mcuId: 'arduino-uno-r3',
    componentIds: [
      { id: 'soil-moisture', qty: 1 },
      { id: 'relay-5v-1ch', qty: 1 },
      { id: 'oled-ssd1306', qty: 1 },
    ],
    steps: [
      { title: '1. Calibrate Dry/Wet Bounds', detail: 'Sample analog raw ADC values in dry air (~580) and submerged water (~260) on pin A0.' },
      { title: '2. Connect Opto-Relay', detail: 'Power the SRD-05VDC relay from 5V/GND and drive IN from digital pin D7.' },
      { title: '3. Add OLED Telemetry', detail: 'Wire SSD1306 SDA/SCL to A4/A5 for live moisture percentage and pump status readout.' },
      { title: '4. Add Hysteresis', detail: 'Turn pump ON below 35% moisture and OFF above 55% to prevent rapid relay chatter.' },
    ],
    wiringNotes: ['Soil Sensor AOUT -> A0', 'Relay IN -> D7', 'OLED SDA/SCL -> A4/A5'],
    presetComponents: [
      { instanceId: 'c_soil', componentId: 'soil-moisture', x: 510, y: 80 },
      { instanceId: 'c_relay', componentId: 'relay-5v-1ch', x: 510, y: 220 },
      { instanceId: 'c_oled', componentId: 'oled-ssd1306', x: 510, y: 360 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: '5V', toNode: 'c_soil', toPin: 'VCC', color: '#dc2626' },
      { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_soil', toPin: 'GND', color: '#1e293b' },
      { id: 'w3', fromNode: 'c_soil', fromPin: 'AOUT', toNode: 'mcu', toPin: 'A0', color: '#d97706' },
      { id: 'w4', fromNode: 'mcu', fromPin: '5V', toNode: 'c_relay', toPin: 'VCC', color: '#dc2626' },
      { id: 'w5', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_relay', toPin: 'GND', color: '#1e293b' },
      { id: 'w6', fromNode: 'mcu', fromPin: 'D7', toNode: 'c_relay', toPin: 'IN', color: '#2563eb' },
      { id: 'w7', fromNode: 'mcu', fromPin: '5V', toNode: 'c_oled', toPin: 'VCC', color: '#dc2626' },
      { id: 'w8', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_oled', toPin: 'GND', color: '#1e293b' },
      { id: 'w9', fromNode: 'mcu', fromPin: 'A4', toNode: 'c_oled', toPin: 'SDA', color: '#059669' },
      { id: 'w10', fromNode: 'mcu', fromPin: 'A5', toNode: 'c_oled', toPin: 'SCL', color: '#7c3aed' },
    ],
    starterCode: `// Automated Irrigation Controller with Hysteresis
const int SOIL_PIN = A0;
const int RELAY_PIN = 7;
bool pumpActive = false;

void setup() {
  Serial.begin(115200);
  pinMode(RELAY_PIN, OUTPUT);
}

void loop() {
  int raw = analogRead(SOIL_PIN);
  int pct = map(raw, 580, 260, 0, 100);
  pct = constrain(pct, 0, 100);
  if (pct < 35) pumpActive = true;
  if (pct > 55) pumpActive = false;
  digitalWrite(RELAY_PIN, pumpActive ? HIGH : LOW);
  Serial.print("Soil Moisture: ");
  Serial.print(pct);
  Serial.println(pumpActive ? "% | PUMP: ON" : "% | PUMP: IDLE");
  delay(1000);
}`,
  },
  {
    id: 'diy-water-tank-pump',
    title: 'Automatic Water Tank Level & Pump Controller',
    difficulty: 'Easy',
    category: 'Smart Home & Utility',
    estimatedHours: 1.5,
    summary: 'Non-contact ultrasonic tank depth sensing that auto-fills a rooftop cistern when water drops low and cuts off before overflow.',
    youtubeVideoId: 'dqB6Vfq2Xcw',
    youtubeTitle: 'Automatic Water Level Indicator & Pump Cutoff with HC-SR04',
    mcuId: 'arduino-uno-r3',
    componentIds: [
      { id: 'hcsr04-ultrasonic', qty: 1 },
      { id: 'relay-5v-1ch', qty: 1 },
      { id: 'oled-ssd1306', qty: 1 },
      { id: 'piezo-buzzer', qty: 1 },
    ],
    steps: [
      { title: '1. Waterproof Ultrasonic Mounting', detail: 'Mount HC-SR04 under the top tank lid at least 15cm above maximum water line to eliminate blind-zone echo.' },
      { title: '2. Dual-Threshold Pump Hysteresis', detail: 'Energize pump relay on D9 when water surface drops past 80cm depth and cut off cleanly at 18cm.' },
      { title: '3. Overflow Failsafe Buzzer', detail: 'Pulse active piezo buzzer on D3 if water rises inside the 12cm safety margin.' },
    ],
    wiringNotes: ['HC-SR04 TRIG->D5, ECHO->D7', 'Relay IN->D9', 'OLED SDA/SCL->A4/A5', 'Buzzer->D3'],
    presetComponents: [
      { instanceId: 'c_sonar', componentId: 'hcsr04-ultrasonic', x: 510, y: 70 },
      { instanceId: 'c_relay', componentId: 'relay-5v-1ch', x: 510, y: 185 },
      { instanceId: 'c_oled', componentId: 'oled-ssd1306', x: 510, y: 300 },
      { instanceId: 'c_buzz', componentId: 'piezo-buzzer', x: 510, y: 410 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: '5V', toNode: 'c_sonar', toPin: 'VCC', color: '#dc2626' },
      { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_sonar', toPin: 'GND', color: '#1e293b' },
      { id: 'w3', fromNode: 'mcu', fromPin: 'D5', toNode: 'c_sonar', toPin: 'TRIG', color: '#2563eb' },
      { id: 'w4', fromNode: 'c_sonar', fromPin: 'ECHO', toNode: 'mcu', toPin: 'D7', color: '#059669' },
      { id: 'w5', fromNode: 'mcu', fromPin: '5V', toNode: 'c_relay', toPin: 'VCC', color: '#dc2626' },
      { id: 'w6', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_relay', toPin: 'GND', color: '#1e293b' },
      { id: 'w7', fromNode: 'mcu', fromPin: 'D9', toNode: 'c_relay', toPin: 'IN', color: '#d97706' },
      { id: 'w8', fromNode: 'mcu', fromPin: '5V', toNode: 'c_oled', toPin: 'VCC', color: '#dc2626' },
      { id: 'w9', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_oled', toPin: 'GND', color: '#1e293b' },
      { id: 'w10', fromNode: 'mcu', fromPin: 'A4', toNode: 'c_oled', toPin: 'SDA', color: '#059669' },
      { id: 'w11', fromNode: 'mcu', fromPin: 'A5', toNode: 'c_oled', toPin: 'SCL', color: '#7c3aed' },
      { id: 'w12', fromNode: 'mcu', fromPin: 'D3', toNode: 'c_buzz', toPin: 'SIG', color: '#7c3aed' },
      { id: 'w13', fromNode: 'c_buzz', fromPin: 'GND', toNode: 'mcu', toPin: 'GND', color: '#1e293b' },
    ],
    starterCode: `// Automatic Water Tank Level & Pump Controller
const int TRIG = 5, ECHO = 7, RELAY = 9, BUZZ = 3;
bool pumpOn = false;

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  pinMode(RELAY, OUTPUT); pinMode(BUZZ, OUTPUT);
}

void loop() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  float gapCm = pulseIn(ECHO, HIGH) * 0.0343 / 2.0;
  if (gapCm > 80.0) pumpOn = true;   // Tank low -> fill
  if (gapCm < 18.0) pumpOn = false;  // Tank full -> stop
  digitalWrite(RELAY, pumpOn ? HIGH : LOW);
  if (gapCm < 12.0) tone(BUZZ, 2000, 120);
  Serial.print("Surface Gap: "); Serial.print(gapCm); Serial.println(" cm");
  delay(800);
}`,
  },
  {
    id: 'diy-air-quality-alarm',
    title: 'Indoor VOC & Smoke Safety Monitor',
    difficulty: 'Easy',
    category: 'Environmental IoT',
    estimatedHours: 1.5,
    summary: 'Detect harmful VOCs and smoke spikes with an MQ-135 sensor, sounding a piezo alert and illuminating warning LEDs.',
    youtubeVideoId: 'ISGIh7QdjSA',
    youtubeTitle: 'MQ-135 Air Quality & Smoke Alarm Calibration Tutorial',
    mcuId: 'arduino-nano-v3',
    componentIds: [
      { id: 'mq135-gas', qty: 1 },
      { id: 'piezo-buzzer', qty: 1 },
      { id: 'led-5mm-cobalt', qty: 1 },
      { id: 'resistor-220', qty: 1 },
    ],
    steps: [
      { title: '1. Sensor Burn-In', detail: 'Pre-heat the MQ-135 SnO2 heater coil at 5V for 24 hours before calibrating clean-air baseline R0.' },
      { title: '2. Analog PPM Thresholding', detail: 'Sample A0 on Arduino Nano and trigger buzzer on D6 if PPM exceeds 450.' },
      { title: '3. Series LED Indicator', detail: 'Connect D13 through the 220Ω current-limiting resistor to the status LED anode.' },
    ],
    wiringNotes: ['MQ-135 AOUT->A0', 'Buzzer->D6', 'D13->220Ω->LED->GND'],
    presetComponents: [
      { instanceId: 'c_mq', componentId: 'mq135-gas', x: 520, y: 80 },
      { instanceId: 'c_buzz', componentId: 'piezo-buzzer', x: 520, y: 210 },
      { instanceId: 'c_res', componentId: 'resistor-220', x: 430, y: 345 },
      { instanceId: 'c_led', componentId: 'led-5mm-cobalt', x: 650, y: 345 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: '5V', toNode: 'c_mq', toPin: 'VCC', color: '#dc2626' },
      { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_mq', toPin: 'GND', color: '#1e293b' },
      { id: 'w3', fromNode: 'c_mq', fromPin: 'AOUT', toNode: 'mcu', toPin: 'A0', color: '#d97706' },
      { id: 'w4', fromNode: 'mcu', fromPin: 'D6', toNode: 'c_buzz', toPin: 'SIG', color: '#2563eb' },
      { id: 'w5', fromNode: 'c_buzz', fromPin: 'GND', toNode: 'mcu', toPin: 'GND', color: '#1e293b' },
      { id: 'w6', fromNode: 'mcu', fromPin: 'D13', toNode: 'c_res', toPin: 'P1', color: '#7c3aed' },
      { id: 'w7', fromNode: 'c_res', fromPin: 'P2', toNode: 'c_led', toPin: 'ANODE', color: '#7c3aed' },
      { id: 'w8', fromNode: 'c_led', fromPin: 'CATHODE', toNode: 'mcu', toPin: 'GND', color: '#1e293b' },
    ],
    starterCode: `// MQ-135 VOC Alarm Monitor
void setup() {
  Serial.begin(115200);
  pinMode(6, OUTPUT);
  pinMode(13, OUTPUT);
}
void loop() {
  int val = analogRead(A0);
  bool alert = val > 420;
  digitalWrite(6, alert);
  digitalWrite(13, alert);
  delay(500);
}`,
  },
  {
    id: 'diy-dc-energy-meter',
    title: 'USB-C & Solar DC Power / Electricity Cost Meter',
    difficulty: 'Easy',
    category: 'Power Metering',
    estimatedHours: 1.5,
    summary: 'Track live DC load voltage, current draw, watt-hours, and estimated electricity cost on an OLED screen with ESP32.',
    youtubeVideoId: 'K1nS1x_TiUA',
    youtubeTitle: 'INA219 Digital DC Watt & Energy Meter with ESP32 & OLED',
    mcuId: 'esp32-wroom-32',
    componentIds: [
      { id: 'ina219-current', qty: 1 },
      { id: 'oled-ssd1306', qty: 1 },
      { id: 'resistor-220', qty: 1 },
      { id: 'led-5mm-cobalt', qty: 1 },
    ],
    steps: [
      { title: '1. Calibrate Shunt Sense Gain', detail: 'Initialize INA219 at 32V/2A range across its 0.1Ω precision sense resistor on GPIO21/GPIO22.' },
      { title: '2. Accumulate Watt-Hours', detail: 'Integrate instantaneous power P = V × I every 500ms into cumulative Wh and VND cost.' },
      { title: '3. Overcurrent Blink Guard', detail: 'Flash GPIO2 indicator LED through 220Ω resistor whenever load exceeds 1,500 mA.' },
    ],
    wiringNotes: ['INA219 SDA/SCL->GPIO21/22', 'OLED SDA/SCL->GPIO21/22', 'GPIO2->220Ω->LED->GND'],
    presetComponents: [
      { instanceId: 'c_ina', componentId: 'ina219-current', x: 520, y: 75 },
      { instanceId: 'c_oled', componentId: 'oled-ssd1306', x: 520, y: 210 },
      { instanceId: 'c_res', componentId: 'resistor-220', x: 430, y: 350 },
      { instanceId: 'c_led', componentId: 'led-5mm-cobalt', x: 640, y: 350 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_ina', toPin: 'VCC', color: '#dc2626' },
      { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_ina', toPin: 'GND', color: '#1e293b' },
      { id: 'w3', fromNode: 'mcu', fromPin: 'GPIO21', toNode: 'c_ina', toPin: 'SDA', color: '#059669' },
      { id: 'w4', fromNode: 'mcu', fromPin: 'GPIO22', toNode: 'c_ina', toPin: 'SCL', color: '#7c3aed' },
      { id: 'w5', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_oled', toPin: 'VCC', color: '#dc2626' },
      { id: 'w6', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_oled', toPin: 'GND', color: '#1e293b' },
      { id: 'w7', fromNode: 'mcu', fromPin: 'GPIO21', toNode: 'c_oled', toPin: 'SDA', color: '#059669' },
      { id: 'w8', fromNode: 'mcu', fromPin: 'GPIO22', toNode: 'c_oled', toPin: 'SCL', color: '#7c3aed' },
      { id: 'w9', fromNode: 'mcu', fromPin: 'GPIO2', toNode: 'c_res', toPin: 'P1', color: '#2563eb' },
      { id: 'w10', fromNode: 'c_res', fromPin: 'P2', toNode: 'c_led', toPin: 'ANODE', color: '#2563eb' },
      { id: 'w11', fromNode: 'c_led', fromPin: 'CATHODE', toNode: 'mcu', toPin: 'GND', color: '#1e293b' },
    ],
    starterCode: `// ESP32 INA219 Energy & Cost Meter
#include <Wire.h>
#include <Adafruit_INA219.h>
Adafruit_INA219 ina219;
float totalWh = 0.0;

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  pinMode(2, OUTPUT);
  ina219.begin();
}
void loop() {
  float mW = ina219.getPower_mW();
  totalWh += (mW / 1000.0f) * (0.5f / 3600.0f);
  digitalWrite(2, ina219.getCurrent_mA() > 1500.0f ? HIGH : LOW);
  Serial.printf("Power: %.1fmW | Energy: %.4fWh\\n", mW, totalWh);
  delay(500);
}`,
  },
  {
    id: 'diy-esp32-weather-station',
    title: 'ESP32 Wi-Fi Weather & Air Quality Station',
    difficulty: 'Easy',
    category: 'Environmental IoT',
    estimatedHours: 2,
    summary: 'Stream precision barometric pressure, temperature, humidity, and OLED diagnostics over Wi-Fi using 3.3V I2C bus sharing.',
    youtubeVideoId: 'CIMKwccjXPI',
    youtubeTitle: 'ESP32 BME280 + OLED Shared I2C Wi-Fi Weather Station',
    mcuId: 'esp32-wroom-32',
    componentIds: [
      { id: 'bme280-sensor', qty: 1 },
      { id: 'oled-ssd1306', qty: 1 },
      { id: 'led-5mm-cobalt', qty: 1 },
      { id: 'resistor-220', qty: 1 },
    ],
    steps: [
      { title: '1. Share the 3.3V I2C Bus', detail: 'Connect both BME280 (0x76) and SSD1306 (0x3C) to GPIO21 (SDA) and GPIO22 (SCL) powered strictly from 3V3.' },
      { title: '2. Add Wi-Fi Status Indicator', detail: 'Wire a 220Ω resistor and LED on GPIO2 to blink during MQTT packet transmission.' },
      { title: '3. Configure Deep Sleep', detail: 'Enable ESP.deepSleep(60e6) for battery-powered outdoor deployments.' },
    ],
    wiringNotes: ['3V3 -> BME280 & OLED VCC', 'GPIO21 -> SDA (shared)', 'GPIO22 -> SCL (shared)'],
    presetComponents: [
      { instanceId: 'c_bme', componentId: 'bme280-sensor', x: 560, y: 54 },
      { instanceId: 'c_oled', componentId: 'oled-ssd1306', x: 560, y: 204 },
      { instanceId: 'c_res', componentId: 'resistor-220', x: 370, y: 360 },
      { instanceId: 'c_led', componentId: 'led-5mm-cobalt', x: 600, y: 360 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_bme', toPin: 'VCC', color: '#dc2626' },
      { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_bme', toPin: 'GND', color: '#1e293b' },
      { id: 'w3', fromNode: 'mcu', fromPin: 'GPIO21', toNode: 'c_bme', toPin: 'SDA', color: '#059669' },
      { id: 'w4', fromNode: 'mcu', fromPin: 'GPIO22', toNode: 'c_bme', toPin: 'SCL', color: '#7c3aed' },
      { id: 'w5', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_oled', toPin: 'VCC', color: '#dc2626' },
      { id: 'w6', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_oled', toPin: 'GND', color: '#1e293b' },
      { id: 'w7', fromNode: 'mcu', fromPin: 'GPIO21', toNode: 'c_oled', toPin: 'SDA', color: '#059669' },
      { id: 'w8', fromNode: 'mcu', fromPin: 'GPIO22', toNode: 'c_oled', toPin: 'SCL', color: '#7c3aed' },
      { id: 'w9', fromNode: 'mcu', fromPin: 'GPIO2', toNode: 'c_res', toPin: 'P1', color: '#2563eb' },
      { id: 'w10', fromNode: 'c_res', fromPin: 'P2', toNode: 'c_led', toPin: 'ANODE', color: '#2563eb' },
      { id: 'w11', fromNode: 'c_led', fromPin: 'CATHODE', toNode: 'mcu', toPin: 'GND', color: '#1e293b' },
    ],
    starterCode: `// ESP32 Shared I2C Weather Station
#include <Wire.h>
#include <Adafruit_BME280.h>
#include <Adafruit_SSD1306.h>

Adafruit_BME280 bme;
Adafruit_SSD1306 display(128, 64, &Wire, -1);

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  bme.begin(0x76);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
}

void loop() {
  float t = bme.readTemperature();
  float h = bme.readHumidity();
  Serial.printf("Temp: %.1fC | RH: %.1f%%\\n", t, h);
  delay(2000);
}`,
  },
  {
    id: 'diy-ultrasonic-radar',
    title: 'Servo-Sweeping Ultrasonic Radar & Alert',
    difficulty: 'Easy',
    category: 'Robotics & Sensing',
    estimatedHours: 2,
    summary: 'Mount an HC-SR04 sonar module onto an SG90 micro servo to scan 180° arcs and trigger an acoustic buzzer when obstacles enter 30cm.',
    youtubeVideoId: 'PA1bvxE0WQg',
    youtubeTitle: 'Arduino Ultrasonic Radar Scanner with SG90 Servo & HC-SR04',
    mcuId: 'arduino-uno-r3',
    componentIds: [
      { id: 'hcsr04-ultrasonic', qty: 1 },
      { id: 'sg90-servo', qty: 1 },
      { id: 'piezo-buzzer', qty: 1 },
    ],
    steps: [
      { title: '1. Power Budget Check', detail: 'Ensure external 5V supply or USB 500mA rail supports SG90 stall peaks alongside HC-SR04.' },
      { title: '2. Servo Sweep PWM', detail: 'Connect SG90 signal to D9 (Timer1 hardware PWM) and sweep 15° to 165° in 5° increments.' },
      { title: '3. Sonar Time-of-Flight', detail: 'Send 10µs pulse on D5 (TRIG), measure ECHO pulse width on D7, compute distance = (duration * 0.0343) / 2.' },
      { title: '4. Proximity Alarm', detail: 'Drive Piezo Buzzer on D3 whenever obstacle distance drops below 30cm.' },
    ],
    wiringNotes: ['HC-SR04 TRIG->D5, ECHO->D7', 'SG90 PWM->D9', 'Buzzer->D3'],
    presetComponents: [
      { instanceId: 'c_sonar', componentId: 'hcsr04-ultrasonic', x: 520, y: 80 },
      { instanceId: 'c_servo', componentId: 'sg90-servo', x: 520, y: 230 },
      { instanceId: 'c_buzz', componentId: 'piezo-buzzer', x: 520, y: 370 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: '5V', toNode: 'c_sonar', toPin: 'VCC', color: '#dc2626' },
      { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_sonar', toPin: 'GND', color: '#1e293b' },
      { id: 'w3', fromNode: 'mcu', fromPin: 'D5', toNode: 'c_sonar', toPin: 'TRIG', color: '#2563eb' },
      { id: 'w4', fromNode: 'c_sonar', fromPin: 'ECHO', toNode: 'mcu', toPin: 'D7', color: '#059669' },
      { id: 'w5', fromNode: 'mcu', fromPin: '5V', toNode: 'c_servo', toPin: 'VCC', color: '#dc2626' },
      { id: 'w6', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_servo', toPin: 'GND', color: '#1e293b' },
      { id: 'w7', fromNode: 'mcu', fromPin: 'D9', toNode: 'c_servo', toPin: 'PWM', color: '#d97706' },
      { id: 'w8', fromNode: 'mcu', fromPin: 'D3', toNode: 'c_buzz', toPin: 'SIG', color: '#7c3aed' },
      { id: 'w9', fromNode: 'c_buzz', fromPin: 'GND', toNode: 'mcu', toPin: 'GND', color: '#1e293b' },
    ],
    starterCode: `// 180-Deg Ultrasonic Radar Scanner
#include <Servo.h>
Servo scanner;
const int TRIG = 5, ECHO = 7, BUZZ = 3;

void setup() {
  Serial.begin(115200);
  scanner.attach(9);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(BUZZ, OUTPUT);
}

void loop() {
  for (int angle = 15; angle <= 165; angle += 10) {
    scanner.write(angle);
    delay(60);
    digitalWrite(TRIG, LOW); delayMicroseconds(2);
    digitalWrite(TRIG, HIGH); delayMicroseconds(10);
    digitalWrite(TRIG, LOW);
    float cm = pulseIn(ECHO, HIGH) * 0.0343 / 2.0;
    if (cm < 30.0) tone(BUZZ, 2200, 80);
    Serial.print(angle); Serial.print(","); Serial.println(cm);
  }
}`,
  },
  {
    id: 'diy-ble-neopixel-beacon',
    title: 'BLE 5.3 Wearable NeoPixel Telemetry Ring',
    difficulty: 'Intermediate',
    category: 'Wearables & BLE',
    estimatedHours: 2.5,
    summary: 'Display heart-rate/battery state on a 12-LED WS2812B ring driven by a dual-core ESP32-S3 with rotary dimming.',
    youtubeVideoId: 'CIMKwccjXPI',
    youtubeTitle: 'ESP32-S3 Addressable WS2812B Ring & ADC Control',
    mcuId: 'esp32-s3',
    componentIds: [
      { id: 'ws2812b-ring', qty: 1 },
      { id: 'potentiometer-10k', qty: 1 },
      { id: 'push-button', qty: 1 },
    ],
    steps: [
      { title: '1. NeoPixel Timing & Power', detail: 'Feed WS2812B 5V rail directly and drive DIN from GPIO14 (use 330Ω inline resistor for signal integrity).' },
      { title: '2. Interactive Mode Ring', detail: 'Use potentiometer on GPIO1 to dial hue/brightness smoothly.' },
      { title: '3. Mode Toggle Button', detail: 'Connect SPST button between 3V3 and GPIO48 to switch telemetry color animations.' },
    ],
    wiringNotes: ['WS2812B 5V->5V, DIN->GPIO14', 'Pot Wiper->GPIO1', 'Button->GPIO48'],
    presetComponents: [
      { instanceId: 'c_ring', componentId: 'ws2812b-ring', x: 520, y: 90 },
      { instanceId: 'c_pot', componentId: 'potentiometer-10k', x: 520, y: 225 },
      { instanceId: 'c_btn', componentId: 'push-button', x: 520, y: 360 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: '5V', toNode: 'c_ring', toPin: 'VCC', color: '#dc2626' },
      { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_ring', toPin: 'GND', color: '#1e293b' },
      { id: 'w3', fromNode: 'mcu', fromPin: 'GPIO14', toNode: 'c_ring', toPin: 'DIN', color: '#2563eb' },
      { id: 'w4', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_pot', toPin: 'VCC', color: '#dc2626' },
      { id: 'w5', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_pot', toPin: 'GND', color: '#1e293b' },
      { id: 'w6', fromNode: 'c_pot', fromPin: 'WIPER', toNode: 'mcu', toPin: 'GPIO1', color: '#059669' },
      { id: 'w7', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_btn', toPin: 'IN', color: '#dc2626' },
      { id: 'w8', fromNode: 'c_btn', fromPin: 'OUT', toNode: 'mcu', toPin: 'GPIO48', color: '#d97706' },
    ],
    starterCode: `// ESP32-S3 Addressable RGB Ring Dial
#include <Adafruit_NeoPixel.h>
Adafruit_NeoPixel ring(12, 14, NEO_GRB + NEO_KHZ800);
void setup() {
  ring.begin();
  ring.setBrightness(40);
  pinMode(48, INPUT);
}
void loop() {
  int val = map(analogRead(1), 0, 4095, 0, 12);
  ring.clear();
  for (int i = 0; i < val; i++) ring.setPixelColor(i, ring.Color(37, 99, 235));
  ring.show();
  delay(50);
}`,
  },
  {
    id: 'diy-rfid-smart-lock',
    title: 'RFID Smart Door Lock with Relay & OLED',
    difficulty: 'Intermediate',
    category: 'Access Control',
    estimatedHours: 3,
    summary: 'Build a 13.56MHz contactless smart lock authenticating UIDs on an ESP32 and actuating a solenoid bolt via opto-relay.',
    youtubeVideoId: '3xb2PLFjJxk',
    youtubeTitle: 'ESP32 RFID RC522 Door Lock with Relay & OLED Display',
    mcuId: 'esp32-wroom-32',
    componentIds: [
      { id: 'rc522-rfid', qty: 1 },
      { id: 'relay-5v-1ch', qty: 1 },
      { id: 'oled-ssd1306', qty: 1 },
      { id: 'piezo-buzzer', qty: 1 },
    ],
    steps: [
      { title: '1. SPI RFID Wiring', detail: 'Connect RC522 exclusively to 3V3 (never 5V!), SCK->GPIO18, SS->GPIO5.' },
      { title: '2. Relay Solenoid Driver', detail: 'Drive the relay IN pin from GPIO13 with a 1N4007 flyback diode across the door strike.' },
      { title: '3. Audit Trail & Audio', detail: 'Show badge status on SSD1306 OLED and chirp the piezo buzzer on GPIO4.' },
    ],
    wiringNotes: ['RC522 3V3->3V3, SCK->GPIO18, SDA->GPIO5', 'Relay IN->GPIO13', 'Buzzer->GPIO4'],
    presetComponents: [
      { instanceId: 'c_rfid', componentId: 'rc522-rfid', x: 520, y: 70 },
      { instanceId: 'c_relay', componentId: 'relay-5v-1ch', x: 520, y: 185 },
      { instanceId: 'c_oled', componentId: 'oled-ssd1306', x: 520, y: 300 },
      { instanceId: 'c_buzz', componentId: 'piezo-buzzer', x: 520, y: 410 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_rfid', toPin: 'VCC', color: '#dc2626' },
      { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_rfid', toPin: 'GND', color: '#1e293b' },
      { id: 'w3', fromNode: 'mcu', fromPin: 'GPIO5', toNode: 'c_rfid', toPin: 'SDA', color: '#2563eb' },
      { id: 'w4', fromNode: 'mcu', fromPin: 'GPIO18', toNode: 'c_rfid', toPin: 'SCK', color: '#d97706' },
      { id: 'w5', fromNode: 'mcu', fromPin: 'VIN', toNode: 'c_relay', toPin: 'VCC', color: '#dc2626' },
      { id: 'w6', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_relay', toPin: 'GND', color: '#1e293b' },
      { id: 'w7', fromNode: 'mcu', fromPin: 'GPIO13', toNode: 'c_relay', toPin: 'IN', color: '#059669' },
      { id: 'w8', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_oled', toPin: 'VCC', color: '#dc2626' },
      { id: 'w9', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_oled', toPin: 'GND', color: '#1e293b' },
      { id: 'w10', fromNode: 'mcu', fromPin: 'GPIO21', toNode: 'c_oled', toPin: 'SDA', color: '#059669' },
      { id: 'w11', fromNode: 'mcu', fromPin: 'GPIO22', toNode: 'c_oled', toPin: 'SCL', color: '#7c3aed' },
      { id: 'w12', fromNode: 'mcu', fromPin: 'GPIO4', toNode: 'c_buzz', toPin: 'SIG', color: '#7c3aed' },
      { id: 'w13', fromNode: 'c_buzz', fromPin: 'GND', toNode: 'mcu', toPin: 'GND', color: '#1e293b' },
    ],
    starterCode: `// ESP32 RFID Smart Lock Controller
#include <SPI.h>
#include <MFRC522.h>
MFRC522 rfid(5, 4);
const int RELAY_PIN = 13;

void setup() {
  Serial.begin(115200);
  SPI.begin();
  rfid.PCD_Init();
  pinMode(RELAY_PIN, OUTPUT);
}

void loop() {
  if (rfid.PICC_IsNewCardPresent() && rfid.PICC_ReadCardSerial()) {
    digitalWrite(RELAY_PIN, HIGH);
    Serial.println("Authorized UID -> Bolt Unlocked");
    delay(3000);
    digitalWrite(RELAY_PIN, LOW);
  }
}`,
  },
  {
    id: 'diy-greenhouse-climate',
    title: 'Automated Greenhouse Climate & Lighting System',
    difficulty: 'Intermediate',
    category: 'Automation',
    estimatedHours: 3,
    summary: 'Closed-loop climate controller regulating ventilation fans, grow-light dimming via LDR feedback, and temperature thresholds.',
    youtubeVideoId: 'pxamGNzrMe0',
    youtubeTitle: 'Raspberry Pi Pico W Automated Greenhouse Controller',
    mcuId: 'rpi-pico-w',
    componentIds: [
      { id: 'dht22-sensor', qty: 1 },
      { id: 'ldr-module', qty: 1 },
      { id: 'relay-5v-1ch', qty: 1 },
      { id: 'oled-ssd1306', qty: 1 },
    ],
    steps: [
      { title: '1. MicroPython ADC Setup', detail: 'Read ambient light on GP26 (16-bit scaled ADC) and DHT22 data on GP16.' },
      { title: '2. Relay Fan Activation', detail: 'Power relay from VBUS (5V) and trigger exhaust fan via GP15 when temperature exceeds 28°C.' },
      { title: '3. Local Telemetry OLED', detail: 'Display real-time VPD (Vapor Pressure Deficit) on the SSD1306 via I2C GP4/GP5.' },
    ],
    wiringNotes: ['LDR AO->GP26', 'DHT22 DATA->GP16', 'Relay IN->GP15', 'OLED SDA/SCL->GP4/GP5'],
    presetComponents: [
      { instanceId: 'c_dht', componentId: 'dht22-sensor', x: 520, y: 70 },
      { instanceId: 'c_ldr', componentId: 'ldr-module', x: 520, y: 185 },
      { instanceId: 'c_relay', componentId: 'relay-5v-1ch', x: 520, y: 300 },
      { instanceId: 'c_oled', componentId: 'oled-ssd1306', x: 520, y: 410 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_dht', toPin: 'VCC', color: '#dc2626' },
      { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_dht', toPin: 'GND', color: '#1e293b' },
      { id: 'w3', fromNode: 'c_dht', fromPin: 'DATA', toNode: 'mcu', toPin: 'GP16', color: '#059669' },
      { id: 'w4', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_ldr', toPin: 'VCC', color: '#dc2626' },
      { id: 'w5', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_ldr', toPin: 'GND', color: '#1e293b' },
      { id: 'w6', fromNode: 'c_ldr', fromPin: 'AO', toNode: 'mcu', toPin: 'GP26', color: '#d97706' },
      { id: 'w7', fromNode: 'mcu', fromPin: 'VBUS', toNode: 'c_relay', toPin: 'VCC', color: '#dc2626' },
      { id: 'w8', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_relay', toPin: 'GND', color: '#1e293b' },
      { id: 'w9', fromNode: 'mcu', fromPin: 'GP15', toNode: 'c_relay', toPin: 'IN', color: '#2563eb' },
      { id: 'w10', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_oled', toPin: 'VCC', color: '#dc2626' },
      { id: 'w11', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_oled', toPin: 'GND', color: '#1e293b' },
      { id: 'w12', fromNode: 'mcu', fromPin: 'GP4', toNode: 'c_oled', toPin: 'SDA', color: '#059669' },
      { id: 'w13', fromNode: 'mcu', fromPin: 'GP5', toNode: 'c_oled', toPin: 'SCL', color: '#7c3aed' },
    ],
    starterCode: `# Raspberry Pi Pico W MicroPython Greenhouse Loop
from machine import Pin, ADC
import dht, time

sensor = dht.DHT22(Pin(16))
ldr = ADC(Pin(26))
fan = Pin(15, Pin.OUT)

while True:
    sensor.measure()
    temp = sensor.temperature()
    fan.value(1 if temp > 28 else 0)
    print(f"Temp: {temp}C | Lux ADC: {ldr.read_u16()}")
    time.sleep(2)`,
  },
  {
    id: 'diy-motion-security-pi',
    title: 'Raspberry Pi 5 Smart Edge Motion & Alert Hub',
    difficulty: 'Intermediate',
    category: 'Security & Edge AI',
    estimatedHours: 3,
    summary: 'Combine PIR infrared intrusion detection with visual warning LED and acoustic alarm logging on Raspberry Pi 5.',
    youtubeVideoId: 'PA1bvxE0WQg',
    youtubeTitle: 'Raspberry Pi PIR Motion Detection Security & Buzzer Hub',
    mcuId: 'raspberry-pi-5',
    componentIds: [
      { id: 'pir-hcsr501', qty: 1 },
      { id: 'piezo-buzzer', qty: 1 },
      { id: 'led-5mm-cobalt', qty: 1 },
      { id: 'resistor-220', qty: 1 },
    ],
    steps: [
      { title: '1. Voltage Compatibility Check', detail: 'HC-SR501 runs on 5V rail while its internal BISS0001 IC outputs a safe 3.3V HIGH pulse directly compatible with Pi 5 GPIO17.' },
      { title: '2. Event-Driven gpiozero Callback', detail: 'Attach pir.when_motion to capture timestamps and pulse the alarm buzzer on GPIO18 and indicator LED on GPIO27.' },
    ],
    wiringNotes: ['PIR VCC->5V, OUT->GPIO17', 'Buzzer->GPIO18', 'GPIO27->220Ω->LED->GND'],
    presetComponents: [
      { instanceId: 'c_pir', componentId: 'pir-hcsr501', x: 520, y: 80 },
      { instanceId: 'c_buzz', componentId: 'piezo-buzzer', x: 520, y: 210 },
      { instanceId: 'c_res', componentId: 'resistor-220', x: 430, y: 345 },
      { instanceId: 'c_led', componentId: 'led-5mm-cobalt', x: 650, y: 345 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: '5V', toNode: 'c_pir', toPin: 'VCC', color: '#dc2626' },
      { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_pir', toPin: 'GND', color: '#1e293b' },
      { id: 'w3', fromNode: 'c_pir', fromPin: 'OUT', toNode: 'mcu', toPin: 'GPIO17', color: '#059669' },
      { id: 'w4', fromNode: 'mcu', fromPin: 'GPIO18', toNode: 'c_buzz', toPin: 'SIG', color: '#2563eb' },
      { id: 'w5', fromNode: 'c_buzz', fromPin: 'GND', toNode: 'mcu', toPin: 'GND', color: '#1e293b' },
      { id: 'w6', fromNode: 'mcu', fromPin: 'GPIO27', toNode: 'c_res', toPin: 'P1', color: '#7c3aed' },
      { id: 'w7', fromNode: 'c_res', fromPin: 'P2', toNode: 'c_led', toPin: 'ANODE', color: '#7c3aed' },
      { id: 'w8', fromNode: 'c_led', fromPin: 'CATHODE', toNode: 'mcu', toPin: 'GND', color: '#1e293b' },
    ],
    starterCode: `# Raspberry Pi 5 Event-Driven Security Node
from gpiozero import MotionSensor, Buzzer, LED
from signal import pause

pir = MotionSensor(17)
buzzer = Buzzer(18)
led = LED(27)

def on_motion():
    print("ALERT: Perimeter motion detected")
    led.on()
    buzzer.beep(on_time=0.2, off_time=0.2, n=3)

pir.when_motion = on_motion
pause()`,
  },
  {
    id: 'diy-smart-incubator-pid',
    title: 'Precision Thermal Incubator & Ventilation Controller',
    difficulty: 'Intermediate',
    category: 'Precision Control',
    estimatedHours: 3.5,
    summary: 'Maintain 37.5°C ±0.3°C and target humidity inside a lab/poultry incubator using DHT22 feedback, heater relay, and alarm buzzer.',
    youtubeVideoId: 'cNxTRirq-DI',
    youtubeTitle: 'Automatic Incubator Temperature & Humidity Controller Build',
    mcuId: 'esp32-wroom-32',
    componentIds: [
      { id: 'dht22-sensor', qty: 1 },
      { id: 'relay-5v-1ch', qty: 1 },
      { id: 'oled-ssd1306', qty: 1 },
      { id: 'piezo-buzzer', qty: 1 },
    ],
    steps: [
      { title: '1. Thermal Probe Placement', detail: 'Position DHT22 midway between heating element and circulating fan for representative chamber air.' },
      { title: '2. Heater Relay Hysteresis', detail: 'Switch heater relay on GPIO13 cleanly with ±0.3°C deadband to extend contact life.' },
      { title: '3. Over-Temp Acoustic Alarm', detail: 'Sound GPIO4 piezo alarm immediately if chamber temperature drifts above 38.8°C.' },
    ],
    wiringNotes: ['DHT22 DATA->GPIO4', 'Relay IN->GPIO13', 'OLED SDA/SCL->GPIO21/22', 'Buzzer->GPIO18'],
    presetComponents: [
      { instanceId: 'c_dht', componentId: 'dht22-sensor', x: 520, y: 70 },
      { instanceId: 'c_relay', componentId: 'relay-5v-1ch', x: 520, y: 185 },
      { instanceId: 'c_oled', componentId: 'oled-ssd1306', x: 520, y: 300 },
      { instanceId: 'c_buzz', componentId: 'piezo-buzzer', x: 520, y: 410 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_dht', toPin: 'VCC', color: '#dc2626' },
      { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_dht', toPin: 'GND', color: '#1e293b' },
      { id: 'w3', fromNode: 'c_dht', fromPin: 'DATA', toNode: 'mcu', toPin: 'GPIO4', color: '#059669' },
      { id: 'w4', fromNode: 'mcu', fromPin: 'VIN', toNode: 'c_relay', toPin: 'VCC', color: '#dc2626' },
      { id: 'w5', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_relay', toPin: 'GND', color: '#1e293b' },
      { id: 'w6', fromNode: 'mcu', fromPin: 'GPIO13', toNode: 'c_relay', toPin: 'IN', color: '#2563eb' },
      { id: 'w7', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_oled', toPin: 'VCC', color: '#dc2626' },
      { id: 'w8', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_oled', toPin: 'GND', color: '#1e293b' },
      { id: 'w9', fromNode: 'mcu', fromPin: 'GPIO21', toNode: 'c_oled', toPin: 'SDA', color: '#059669' },
      { id: 'w10', fromNode: 'mcu', fromPin: 'GPIO22', toNode: 'c_oled', toPin: 'SCL', color: '#7c3aed' },
      { id: 'w11', fromNode: 'mcu', fromPin: 'GPIO18', toNode: 'c_buzz', toPin: 'SIG', color: '#d97706' },
      { id: 'w12', fromNode: 'c_buzz', fromPin: 'GND', toNode: 'mcu', toPin: 'GND', color: '#1e293b' },
    ],
    starterCode: `// Precision Thermal Incubator Controller (37.5C Setpoint)
#include <DHT.h>
DHT dht(4, DHT22);
const int HEATER_RELAY = 13, ALARM_PIN = 18;

void setup() {
  Serial.begin(115200);
  dht.begin();
  pinMode(HEATER_RELAY, OUTPUT);
  pinMode(ALARM_PIN, OUTPUT);
}
void loop() {
  float t = dht.readTemperature();
  if (t < 37.2) digitalWrite(HEATER_RELAY, HIGH);
  if (t > 37.8) digitalWrite(HEATER_RELAY, LOW);
  digitalWrite(ALARM_PIN, t > 38.8 ? HIGH : LOW);
  delay(1500);
}`,
  },
  {
    id: 'diy-lora-telemetry',
    title: 'LoRa 433MHz Off-Grid Farm Telemetry Node',
    difficulty: 'Intermediate',
    category: 'Long-Range Comms',
    estimatedHours: 3.5,
    summary: 'Transmit soil moisture and temperature packets up to 8km over SX1278 LoRa using deep sleep and Li-Ion solar charging.',
    youtubeVideoId: 'Hsj8bu1OdAg',
    youtubeTitle: 'ESP32 LoRa SX1278 Long-Range Off-Grid Telemetry',
    mcuId: 'esp32-wroom-32',
    componentIds: [
      { id: 'lora-sx1278', qty: 1 },
      { id: 'dht22-sensor', qty: 1 },
      { id: 'tp4056-charger', qty: 1 },
    ],
    steps: [
      { title: '1. Antenna & Impedance Safety', detail: 'NEVER power on the RA-02 LoRa module without attaching the 433MHz helical antenna—RF reflection can burn the PA.' },
      { title: '2. SPI Bus Wiring', detail: 'Wire NSS->GPIO5, SCK->GPIO18, MISO->GPIO19, MOSI->GPIO23 at 3.3V.' },
      { title: '3. Spreading Factor Tuning', detail: 'Configure SF10 / 125kHz bandwidth for maximum link budget in rural terrain.' },
    ],
    wiringNotes: ['RA-02 3V3->3V3, NSS->GPIO5, SCK->GPIO18', 'DHT22 DATA->GPIO4', 'TP4056 IN+->VIN'],
    presetComponents: [
      { instanceId: 'c_lora', componentId: 'lora-sx1278', x: 520, y: 90 },
      { instanceId: 'c_dht', componentId: 'dht22-sensor', x: 520, y: 230 },
      { instanceId: 'c_pwr', componentId: 'tp4056-charger', x: 520, y: 370 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_lora', toPin: 'VCC', color: '#dc2626' },
      { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_lora', toPin: 'GND', color: '#1e293b' },
      { id: 'w3', fromNode: 'mcu', fromPin: 'GPIO5', toNode: 'c_lora', toPin: 'NSS', color: '#2563eb' },
      { id: 'w4', fromNode: 'mcu', fromPin: 'GPIO18', toNode: 'c_lora', toPin: 'SCK', color: '#d97706' },
      { id: 'w5', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_dht', toPin: 'VCC', color: '#dc2626' },
      { id: 'w6', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_dht', toPin: 'GND', color: '#1e293b' },
      { id: 'w7', fromNode: 'c_dht', fromPin: 'DATA', toNode: 'mcu', toPin: 'GPIO4', color: '#059669' },
      { id: 'w8', fromNode: 'mcu', fromPin: 'VIN', toNode: 'c_pwr', toPin: 'IN_5V', color: '#dc2626' },
      { id: 'w9', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_pwr', toPin: 'GND', color: '#1e293b' },
    ],
    starterCode: `// ESP32 + SX1278 LoRa Off-Grid Beacon
#include <LoRa.h>
void setup() {
  Serial.begin(115200);
  LoRa.setPins(5, 14, 2);
  LoRa.begin(433E6);
  LoRa.setSpreadingFactor(10);
}
void loop() {
  LoRa.beginPacket();
  LoRa.print("NODE1,T=24.2,RH=58");
  LoRa.endPacket();
  esp_deep_sleep(60000000ULL);
}`,
  },
  {
    id: 'diy-obstacle-robot-car',
    title: 'Autonomous Obstacle-Avoiding 2WD Robot Rover',
    difficulty: 'Intermediate',
    category: 'Mobile Robotics',
    estimatedHours: 4,
    summary: 'Scan surroundings with a servo-mounted HC-SR04 sonar head and steer an L298N differential drive chassis powered by an LM2596 buck rail.',
    youtubeVideoId: 'tXsP9STxdBc',
    youtubeTitle: 'Arduino Obstacle Avoiding 2WD Robot Car (L298N + HC-SR04 + SG90)',
    mcuId: 'arduino-uno-r3',
    componentIds: [
      { id: 'hcsr04-ultrasonic', qty: 1 },
      { id: 'sg90-servo', qty: 1 },
      { id: 'l298n-motor-driver', qty: 1 },
      { id: 'lm2596-buck', qty: 1 },
    ],
    steps: [
      { title: '1. Clean 5V Logic Power', detail: 'Step down 7.4V–12V Li-Ion battery pack to stable 5V through LM2596 so motor stalls never brown out the UNO.' },
      { title: '2. Sonar Turret Sweep', detail: 'Mount HC-SR04 atop SG90 servo (D9) to compare left vs right clearance whenever an obstacle blocks < 25cm.' },
      { title: '3. L298N H-Bridge Control', detail: 'Drive ENA speed PWM on D3 and motor direction on D2.' },
    ],
    wiringNotes: ['HC-SR04 TRIG->D5, ECHO->D7', 'SG90 PWM->D9', 'L298N ENA->D3, IN1->D2', 'LM2596 5V->VIN'],
    presetComponents: [
      { instanceId: 'c_sonar', componentId: 'hcsr04-ultrasonic', x: 510, y: 65 },
      { instanceId: 'c_servo', componentId: 'sg90-servo', x: 510, y: 175 },
      { instanceId: 'c_l298', componentId: 'l298n-motor-driver', x: 510, y: 295 },
      { instanceId: 'c_buck', componentId: 'lm2596-buck', x: 510, y: 410 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: '5V', toNode: 'c_sonar', toPin: 'VCC', color: '#dc2626' },
      { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_sonar', toPin: 'GND', color: '#1e293b' },
      { id: 'w3', fromNode: 'mcu', fromPin: 'D5', toNode: 'c_sonar', toPin: 'TRIG', color: '#2563eb' },
      { id: 'w4', fromNode: 'c_sonar', fromPin: 'ECHO', toNode: 'mcu', toPin: 'D7', color: '#059669' },
      { id: 'w5', fromNode: 'mcu', fromPin: '5V', toNode: 'c_servo', toPin: 'VCC', color: '#dc2626' },
      { id: 'w6', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_servo', toPin: 'GND', color: '#1e293b' },
      { id: 'w7', fromNode: 'mcu', fromPin: 'D9', toNode: 'c_servo', toPin: 'PWM', color: '#d97706' },
      { id: 'w8', fromNode: 'mcu', fromPin: '5V', toNode: 'c_l298', toPin: 'VCC', color: '#dc2626' },
      { id: 'w9', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_l298', toPin: 'GND', color: '#1e293b' },
      { id: 'w10', fromNode: 'mcu', fromPin: 'D3', toNode: 'c_l298', toPin: 'ENA', color: '#7c3aed' },
      { id: 'w11', fromNode: 'mcu', fromPin: 'D2', toNode: 'c_l298', toPin: 'IN1', color: '#059669' },
      { id: 'w12', fromNode: 'mcu', fromPin: '5V', toNode: 'c_buck', toPin: 'VIN', color: '#dc2626' },
      { id: 'w13', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_buck', toPin: 'GND', color: '#1e293b' },
    ],
    starterCode: `// Autonomous 2WD Obstacle Avoiding Rover
#include <Servo.h>
Servo neck;
const int TRIG = 5, ECHO = 7, ENA = 3, IN1 = 2;

void setup() {
  neck.attach(9); neck.write(90);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  pinMode(ENA, OUTPUT); pinMode(IN1, OUTPUT);
}
void loop() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  float cm = pulseIn(ECHO, HIGH) * 0.0343 / 2.0;
  if (cm < 25.0) {
    analogWrite(ENA, 0);
    neck.write(35); delay(250);
    neck.write(145); delay(250);
    neck.write(90);
  } else {
    digitalWrite(IN1, HIGH);
    analogWrite(ENA, 190);
  }
}`,
  },
  {
    id: 'diy-laser-lidar-scanner',
    title: 'Laser ToF Lidar Turret Mapper',
    difficulty: 'Hard',
    category: 'Robotics & Sensing',
    estimatedHours: 4.5,
    summary: 'Combine a 940nm VL53L0X laser Time-of-Flight sensor with an SG90 servo and Teensy 4.1 for rapid room contour mapping.',
    youtubeVideoId: 'mNnX_Hzhm44',
    youtubeTitle: 'VL53L0X Time-of-Flight Laser Lidar Scanner with Servo',
    mcuId: 'teensy-4-1',
    componentIds: [
      { id: 'vl53l0x-tof', qty: 1 },
      { id: 'sg90-servo', qty: 1 },
      { id: 'oled-ssd1306', qty: 1 },
    ],
    steps: [
      { title: '1. 3.3V I2C Pull-Ups', detail: 'Use Teensy 4.1 3.3V I2C pins 18 (SDA0) and 19 (SCL0) with both VL53L0X and SSD1306 OLED.' },
      { title: '2. Polar-to-Cartesian Projection', detail: 'Convert (angle, distance_mm) pairs into X/Y obstacle points over USB High-Speed Serial.' },
    ],
    wiringNotes: ['VL53L0X & OLED SDA/SCL->18/19', 'SG90 PWM->2/PWM'],
    presetComponents: [
      { instanceId: 'c_tof', componentId: 'vl53l0x-tof', x: 520, y: 80 },
      { instanceId: 'c_servo', componentId: 'sg90-servo', x: 520, y: 225 },
      { instanceId: 'c_oled', componentId: 'oled-ssd1306', x: 520, y: 365 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_tof', toPin: 'VCC', color: '#dc2626' },
      { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_tof', toPin: 'GND', color: '#1e293b' },
      { id: 'w3', fromNode: 'mcu', fromPin: 'SDA0', toNode: 'c_tof', toPin: 'SDA', color: '#059669' },
      { id: 'w4', fromNode: 'mcu', fromPin: 'SCL0', toNode: 'c_tof', toPin: 'SCL', color: '#7c3aed' },
      { id: 'w5', fromNode: 'mcu', fromPin: 'VIN', toNode: 'c_servo', toPin: 'VCC', color: '#dc2626' },
      { id: 'w6', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_servo', toPin: 'GND', color: '#1e293b' },
      { id: 'w7', fromNode: 'mcu', fromPin: 'PWM2', toNode: 'c_servo', toPin: 'PWM', color: '#d97706' },
      { id: 'w8', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_oled', toPin: 'VCC', color: '#dc2626' },
      { id: 'w9', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_oled', toPin: 'GND', color: '#1e293b' },
      { id: 'w10', fromNode: 'mcu', fromPin: 'SDA0', toNode: 'c_oled', toPin: 'SDA', color: '#059669' },
      { id: 'w11', fromNode: 'mcu', fromPin: 'SCL0', toNode: 'c_oled', toPin: 'SCL', color: '#7c3aed' },
    ],
    starterCode: `// Teensy 4.1 600MHz Laser ToF Scanner
#include <Wire.h>
#include <Servo.h>
Servo turret;
void setup() {
  Wire.begin();
  turret.attach(2);
  Serial.begin(115200);
}
void loop() {}`,
  },
  {
    id: 'diy-cnc-stepper-axis',
    title: 'Precision Stepper Linear Actuator & Limit Stage',
    difficulty: 'Hard',
    category: 'Mechatronics & CNC',
    estimatedHours: 5,
    summary: 'Build a microstepped NEMA 17 linear stage with trapezoidal acceleration profiles and mechanical homing switch.',
    youtubeVideoId: 'jlVZ1POAKZE',
    youtubeTitle: 'NEMA 17 Stepper + A4988 Driver + Homing Limit Switch CNC Axis',
    mcuId: 'arduino-mega-2560',
    componentIds: [
      { id: 'nema17-a4988', qty: 1 },
      { id: 'push-button', qty: 1 },
      { id: 'potentiometer-10k', qty: 1 },
    ],
    steps: [
      { title: '1. Set A4988 Vref Current Limit', detail: 'Adjust the driver trimpot so Vref = I_max * 8 * R_sense before attaching the stepper.' },
      { title: '2. Homing Sequence', detail: 'Drive stage backward until limit switch triggers on D5, then zero machine coordinates.' },
    ],
    wiringNotes: ['A4988 STEP->D9, DIR->D11', 'Limit Switch->D5', 'Speed Pot->A0'],
    presetComponents: [
      { instanceId: 'c_step', componentId: 'nema17-a4988', x: 520, y: 90 },
      { instanceId: 'c_lim', componentId: 'push-button', x: 520, y: 235 },
      { instanceId: 'c_pot', componentId: 'potentiometer-10k', x: 520, y: 370 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: '5V', toNode: 'c_step', toPin: 'VDD', color: '#dc2626' },
      { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_step', toPin: 'GND', color: '#1e293b' },
      { id: 'w3', fromNode: 'mcu', fromPin: 'D9', toNode: 'c_step', toPin: 'STEP', color: '#2563eb' },
      { id: 'w4', fromNode: 'mcu', fromPin: 'D11', toNode: 'c_step', toPin: 'DIR', color: '#d97706' },
      { id: 'w5', fromNode: 'mcu', fromPin: '5V', toNode: 'c_lim', toPin: 'IN', color: '#dc2626' },
      { id: 'w6', fromNode: 'c_lim', fromPin: 'OUT', toNode: 'mcu', toPin: 'D5', color: '#7c3aed' },
      { id: 'w7', fromNode: 'mcu', fromPin: '5V', toNode: 'c_pot', toPin: 'VCC', color: '#dc2626' },
      { id: 'w8', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_pot', toPin: 'GND', color: '#1e293b' },
      { id: 'w9', fromNode: 'c_pot', fromPin: 'WIPER', toNode: 'mcu', toPin: 'A0', color: '#059669' },
    ],
    starterCode: `// Trapezoidal Microstep Actuator Control
const int STEP_PIN = 9, DIR_PIN = 11, LIMIT_PIN = 5, POT_PIN = A0;
void setup() {
  pinMode(STEP_PIN, OUTPUT);
  pinMode(DIR_PIN, OUTPUT);
  pinMode(LIMIT_PIN, INPUT);
  digitalWrite(DIR_PIN, HIGH);
}
void loop() {
  if (digitalRead(LIMIT_PIN) == HIGH) return;
  int delayUs = map(analogRead(POT_PIN), 0, 1023, 2500, 350);
  digitalWrite(STEP_PIN, HIGH); delayMicroseconds(delayUs);
  digitalWrite(STEP_PIN, LOW);  delayMicroseconds(delayUs);
}`,
  },
  {
    id: 'diy-canbus-obd-logger',
    title: 'Automotive CAN Bus Telemetry & GPS Blackbox',
    difficulty: 'Hard',
    category: 'Automotive & Industrial',
    estimatedHours: 6,
    summary: 'Sniff 500kbps vehicle CAN frames via MCP2515 and correlate RPM/coolant metrics with NEO-6M GPS coordinates.',
    youtubeVideoId: 'WtBi7-IF9Fg',
    youtubeTitle: 'STM32 Industrial Fieldbus CAN Telemetry & GNSS Blackbox',
    mcuId: 'stm32-bluepill',
    componentIds: [
      { id: 'mcp2515-can', qty: 1 },
      { id: 'neo6m-gps', qty: 1 },
      { id: 'oled-ssd1306', qty: 1 },
    ],
    steps: [
      { title: '1. CAN Bus 120Ω Termination', detail: 'Leave the onboard 120Ω jumper open when tapping an already-terminated vehicle OBD-II bus.' },
      { title: '2. Hardware UART GPS Parsing', detail: 'Parse NMEA $GPRMC sentences on STM32 USART1 (PA9/PA10) using interrupt ring buffers.' },
    ],
    wiringNotes: ['NEO-6M TX->PA10, RX->PA9', 'OLED SDA/SCL->PB7/PB6', 'MCP2515 CS->PA8'],
    presetComponents: [
      { instanceId: 'c_can', componentId: 'mcp2515-can', x: 520, y: 80 },
      { instanceId: 'c_gps', componentId: 'neo6m-gps', x: 520, y: 220 },
      { instanceId: 'c_oled', componentId: 'oled-ssd1306', x: 520, y: 365 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: '5V', toNode: 'c_can', toPin: 'VCC', color: '#dc2626' },
      { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_can', toPin: 'GND', color: '#1e293b' },
      { id: 'w3', fromNode: 'mcu', fromPin: 'PA8', toNode: 'c_can', toPin: 'CS', color: '#d97706' },
      { id: 'w4', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_gps', toPin: 'VCC', color: '#dc2626' },
      { id: 'w5', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_gps', toPin: 'GND', color: '#1e293b' },
      { id: 'w6', fromNode: 'c_gps', fromPin: 'TX', toNode: 'mcu', toPin: 'PA10', color: '#059669' },
      { id: 'w7', fromNode: 'mcu', fromPin: 'PA9', toNode: 'c_gps', toPin: 'RX', color: '#2563eb' },
      { id: 'w8', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_oled', toPin: 'VCC', color: '#dc2626' },
      { id: 'w9', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_oled', toPin: 'GND', color: '#1e293b' },
      { id: 'w10', fromNode: 'mcu', fromPin: 'PB7', toNode: 'c_oled', toPin: 'SDA', color: '#059669' },
      { id: 'w11', fromNode: 'mcu', fromPin: 'PB6', toNode: 'c_oled', toPin: 'SCL', color: '#7c3aed' },
    ],
    starterCode: `// STM32F103 CAN + NMEA Telemetry Logger
#include <Arduino.h>
void setup() {
  Serial.begin(115200);
  Serial1.begin(9600);
  Serial.println("CAN 500kbps + GNSS Logger Ready");
}
void loop() {}`,
  },
  {
    id: 'diy-pid-balancing-bot',
    title: 'PID Self-Balancing Two-Wheel Robot',
    difficulty: 'Hard',
    category: 'Robotics & Control',
    estimatedHours: 8,
    summary: 'Fuse MPU-6050 accelerometer and gyroscope readings via Complementary/Kalman filter to drive an L298N H-bridge in a 200Hz PID loop.',
    youtubeVideoId: 'h8H8bgWLwpI',
    youtubeTitle: 'Self-Balancing Two-Wheel Robot with MPU-6050 & PID Loop',
    mcuId: 'esp32-wroom-32',
    componentIds: [
      { id: 'mpu6050-imu', qty: 1 },
      { id: 'l298n-motor-driver', qty: 1 },
      { id: 'oled-ssd1306', qty: 1 },
      { id: 'lm2596-buck', qty: 1 },
    ],
    steps: [
      { title: '1. Center of Mass & IMU Mounting', detail: 'Mount MPU-6050 rigidly along the wheel axle centerline to minimize centrifugal acceleration artifacts.' },
      { title: '2. 200Hz Complementary Filter', detail: 'Combine 98% gyro integration with 2% atan2 accelerometer tilt angle every 5ms.' },
      { title: '3. PID Loop Tuning', detail: 'Tune Kp until brisk oscillation, add Kd to damp overshoot, and small Ki to reject steady-state battery sag.' },
    ],
    wiringNotes: ['MPU6050 & OLED SDA/SCL->GPIO21/22', 'L298N ENA->GPIO13, IN1->GPIO4', 'LM2596 VIN->VIN'],
    presetComponents: [
      { instanceId: 'c_imu', componentId: 'mpu6050-imu', x: 520, y: 70 },
      { instanceId: 'c_l298', componentId: 'l298n-motor-driver', x: 520, y: 185 },
      { instanceId: 'c_oled', componentId: 'oled-ssd1306', x: 520, y: 300 },
      { instanceId: 'c_buck', componentId: 'lm2596-buck', x: 520, y: 410 },
    ],
    presetWires: [
      { id: 'w1', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_imu', toPin: 'VCC', color: '#dc2626' },
      { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_imu', toPin: 'GND', color: '#1e293b' },
      { id: 'w3', fromNode: 'mcu', fromPin: 'GPIO21', toNode: 'c_imu', toPin: 'SDA', color: '#059669' },
      { id: 'w4', fromNode: 'mcu', fromPin: 'GPIO22', toNode: 'c_imu', toPin: 'SCL', color: '#7c3aed' },
      { id: 'w5', fromNode: 'mcu', fromPin: 'VIN', toNode: 'c_l298', toPin: 'VCC', color: '#dc2626' },
      { id: 'w6', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_l298', toPin: 'GND', color: '#1e293b' },
      { id: 'w7', fromNode: 'mcu', fromPin: 'GPIO13', toNode: 'c_l298', toPin: 'ENA', color: '#2563eb' },
      { id: 'w8', fromNode: 'mcu', fromPin: 'GPIO4', toNode: 'c_l298', toPin: 'IN1', color: '#d97706' },
      { id: 'w9', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_oled', toPin: 'VCC', color: '#dc2626' },
      { id: 'w10', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_oled', toPin: 'GND', color: '#1e293b' },
      { id: 'w11', fromNode: 'mcu', fromPin: 'GPIO21', toNode: 'c_oled', toPin: 'SDA', color: '#059669' },
      { id: 'w12', fromNode: 'mcu', fromPin: 'GPIO22', toNode: 'c_oled', toPin: 'SCL', color: '#7c3aed' },
      { id: 'w13', fromNode: 'mcu', fromPin: 'VIN', toNode: 'c_buck', toPin: 'VIN', color: '#dc2626' },
      { id: 'w14', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_buck', toPin: 'GND', color: '#1e293b' },
    ],
    starterCode: `// 200Hz PID Self-Balancing Loop
float Kp = 24.5, Ki = 1.2, Kd = 0.85;
float integral = 0, prevErr = 0;

float computePID(float targetAngle, float currentAngle, float dt) {
  float err = targetAngle - currentAngle;
  integral = constrain(integral + err * dt, -50, 50);
  float deriv = (err - prevErr) / dt;
  prevErr = err;
  return constrain(Kp * err + Ki * integral + Kd * deriv, -255, 255);
}`,
  },
];

export const DIY_BLUEPRINTS: DiyBlueprint[] = sortDiyBlueprintsByLevel(RAW_DIY_BLUEPRINTS);
