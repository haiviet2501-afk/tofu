import {
  AcademyBadge,
  CurriculumStageId,
  LabEvaluationResult,
  MicrocontrollerSpec,
  PlacedComponent,
  SimulationSnapshot,
  SimulatorLabChallenge,
  WireConnection,
} from '../types/iot';

export interface CurriculumStageMeta {
  id: CurriculumStageId;
  order: number;
  shortLabel: string;
  shortLabelVi: string;
  title: string;
  titleVi: string;
  summary: string;
  summaryVi: string;
  courseId: string;
  labId: string;
}

export const CURRICULUM_STAGES: CurriculumStageMeta[] = [
  {
    id: '01-led',
    order: 1,
    shortLabel: '01 · Blinking LED',
    shortLabelVi: '01 · Nhấp Nháy LED',
    title: 'GPIO Output, Ohm’s Law & Current Limiting',
    titleVi: 'Ngõ ra GPIO, Định luật Ohm & Điện trở hạn dòng',
    summary: 'Drive an LED safely through a 220Ω series resistor without exceeding GPIO current limits.',
    summaryVi: 'Điều khiển LED an toàn qua điện trở 220Ω bảo vệ chân GPIO.',
    courseId: 'course-electronics-101',
    labId: 'lab-01-led',
  },
  {
    id: '02-sensors',
    order: 2,
    shortLabel: '02 · Reading Sensors',
    shortLabelVi: '02 · Đọc Cảm Biến',
    title: 'Analog / Digital Sensor Interfacing & Level Safety',
    titleVi: 'Giao tiếp Cảm biến Analog/Digital & Bảo vệ Mức Logic',
    summary: 'Acquire temperature, humidity, or ultrasonic distance cleanly with safe supply rails.',
    summaryVi: 'Thu thập nhiệt độ, độ ẩm hoặc siêu âm chuẩn xác theo đúng mức áp.',
    courseId: 'course-electronics-101',
    labId: 'lab-02-sensors',
  },
  {
    id: '03-motors',
    order: 3,
    shortLabel: '03 · Motor Control',
    shortLabelVi: '03 · Điều Khiển Động Cơ',
    title: 'PWM Servo & H-Bridge DC Motor Drive',
    titleVi: 'Điều chế xung PWM Servo & Mạch Cầu H Động Cơ DC',
    summary: 'Generate 50Hz servo pulses and H-bridge PWM signals using TB6612FNG / SG90.',
    summaryVi: 'Tạo xung PWM điều khiển góc Servo SG90 và tốc độ động cơ qua TB6612FNG.',
    courseId: 'course-mechanics-mechatronics',
    labId: 'lab-03-motors',
  },
  {
    id: '04-comm',
    order: 4,
    shortLabel: '04 · Comm (I2C/SPI/UART)',
    shortLabelVi: '04 · Truyền Thông (I2C/SPI/UART)',
    title: 'Multi-Device I2C Bus Sharing & Serial Framing',
    titleVi: 'Chia Sẻ Bus I2C Nhiều Thiết Bị & Khung Truyền Serial',
    summary: 'Share SDA/SCL lines across sensors and OLED displays at 3.3V logic.',
    summaryVi: 'Ghép chung cảm biến và màn hình OLED trên cùng bus I2C 3.3V.',
    courseId: 'course-embedded-rtos',
    labId: 'lab-04-i2c',
  },
  {
    id: '05-interrupts',
    order: 5,
    shortLabel: '05 · Interrupts & Timers',
    shortLabelVi: '05 · Ngắt & Bộ Định Thời',
    title: 'Hardware Edge Interrupts & Non-Blocking Timers',
    titleVi: 'Ngắt Cứng Cạnh Lên/Xuống & Timer Không Chặn CPU',
    summary: 'Capture instantaneous push-button events via attachInterrupt without polling delay().',
    summaryVi: 'Bắt sự kiện nút nhấn tức thời bằng ngắt ngoài thay cho hàm delay().',
    courseId: 'course-embedded-rtos',
    labId: 'lab-05-interrupts',
  },
  {
    id: '06-rtos',
    order: 6,
    shortLabel: '06 · FreeRTOS',
    shortLabelVi: '06 · Hệ Điều Hành RTOS',
    title: 'Deterministic Tasks, Queues & Dual-Core Scheduling',
    titleVi: 'Tác Vụ Thời Gian Thực FreeRTOS, Hàng Đợi & Đa Nhân',
    summary: 'Run concurrent telemetry and actuator tasks using vTaskDelayUntil at fixed 100Hz.',
    summaryVi: 'Chạy song song tác vụ cảm biến và chấp hành bằng vTaskDelayUntil chuẩn 100Hz.',
    courseId: 'course-embedded-rtos',
    labId: 'lab-06-rtos',
  },
  {
    id: '07-iot',
    order: 7,
    shortLabel: '07 · IoT (MQTT)',
    shortLabelVi: '07 · IoT & Giao Thức MQTT',
    title: 'Wi-Fi MQTT Telemetry, QoS & Last Will Failover',
    titleVi: 'Truyền Dữ Liệu MQTT Qua Wi-Fi, QoS & Last Will',
    summary: 'Stream verified sensor telemetry over MQTT brokers with LWT offline alerts.',
    summaryVi: 'Gửi dữ liệu cảm biến lên MQTT Broker kèm cảnh báo mất kết nối LWT.',
    courseId: 'course-automation-iiot',
    labId: 'lab-07-mqtt',
  },
  {
    id: '08-mechatronics',
    order: 8,
    shortLabel: '08 · Mechatronics (PID & Encoders)',
    shortLabelVi: '08 · Cơ Điện Tử (PID & Encoder)',
    title: 'PID Motor Control, Quadrature Encoders & Position Control',
    titleVi: 'Điều Khiển PID Động Cơ, Đọc Encoder & Điều Khiển Vị Trí',
    summary: 'Close the feedback loop between a 600 PPR optical encoder and a TB6612FNG motor driver.',
    summaryVi: 'Khép vòng hồi tiếp giữa Encoder quang 600 xung và mạch cầu H TB6612FNG.',
    courseId: 'course-mechatronics-pid',
    labId: 'lab-08-mechatronics-pid',
  },
];

export const ACADEMY_BADGES: AcademyBadge[] = [
  {
    id: 'badge-ohm-guardian',
    title: 'Current Limiter',
    titleVi: 'Chuyên Gia Hạn Dòng',
    description: 'Verified safe LED current-limiting wiring in the live simulator.',
    descriptionVi: 'Hoàn thành bài lab bảo vệ LED bằng điện trở 220Ω không lỗi quá dòng.',
    stageOrder: 1,
  },
  {
    id: 'badge-sensor-architect',
    title: 'Sensor Architect',
    titleVi: 'Kiến Trúc Sư Cảm Biến',
    description: 'Wired and energized environmental / range sensing with zero rail conflicts.',
    descriptionVi: 'Hoàn thành bài lab đọc cảm biến an toàn điện áp.',
    stageOrder: 2,
  },
  {
    id: 'badge-motor-commander',
    title: 'PWM Actuator Driver',
    titleVi: 'Điều Khiển Chấp Hành PWM',
    description: 'Built and ran a live PWM motor/servo actuation stage.',
    descriptionVi: 'Chạy mô phỏng mạch điều khiển động cơ/servo PWM đạt chuẩn.',
    stageOrder: 3,
  },
  {
    id: 'badge-bus-master',
    title: 'I2C Bus Master',
    titleVi: 'Bậc Thầy Giao Tiếp I2C',
    description: 'Shared SDA/SCL lines across sensor + OLED nodes without address collision.',
    descriptionVi: 'Ghép chung cảm biến và OLED trên bus I2C 3.3V thành công.',
    stageOrder: 4,
  },
  {
    id: 'badge-isr-engineer',
    title: 'Interrupt & RTOS Engineer',
    titleVi: 'Kỹ Sư Ngắt & RTOS',
    description: 'Verified non-blocking hardware interrupt and RTOS task structure.',
    descriptionVi: 'Hoàn thành bài lab ngắt cứng hoặc tác vụ FreeRTOS không chặn.',
    stageOrder: 6,
  },
  {
    id: 'badge-mechatronics-pro',
    title: 'Mechatronics PID Specialist',
    titleVi: 'Chuyên Gia Cơ Điện Tử PID',
    description: 'Closed the loop on quadrature encoder + TB6612FNG PID motor position control.',
    descriptionVi: 'Hoàn thành mạch vòng kín PID đọc Encoder điều khiển vị trí động cơ.',
    stageOrder: 8,
  },
];

export const SIMULATOR_LABS: SimulatorLabChallenge[] = [
  {
    id: 'lab-01-led',
    stageId: '01-led',
    stageOrder: 1,
    title: 'Lab 01: Safe 220Ω LED Blink on Arduino UNO',
    titleVi: 'Bài Lab 01: Nhấp Nháy LED An Toàn Với Điện Trở 220Ω',
    summary: 'Verify an LED wired through a 220Ω series resistor to D13 and GND, then run the simulator.',
    summaryVi: 'Kiểm tra mạch LED nối tiếp điện trở 220Ω vào chân D13 và GND, sau đó chạy mô phỏng.',
    mcuId: 'arduino-uno-r3',
    presetComponents: [
      { instanceId: 'lab_res', componentId: 'resistor-220', x: 470, y: 120 },
      { instanceId: 'lab_led', componentId: 'led-5mm-cobalt', x: 640, y: 120 },
    ],
    presetWires: [
      { id: 'lw1', fromNode: 'mcu', fromPin: 'D13', toNode: 'lab_res', toPin: 'P1', color: '#2563eb' },
      { id: 'lw2', fromNode: 'lab_res', fromPin: 'P2', toNode: 'lab_led', toPin: 'ANODE', color: '#2563eb' },
      { id: 'lw3', fromNode: 'lab_led', fromPin: 'CATHODE', toNode: 'mcu', toPin: 'GND', color: '#1e293b' },
    ],
    starterCode: `const int LED_PIN = 13;\nvoid setup() {\n  pinMode(LED_PIN, OUTPUT);\n  Serial.begin(115200);\n}\nvoid loop() {\n  digitalWrite(LED_PIN, HIGH);\n  delay(500);\n  digitalWrite(LED_PIN, LOW);\n  delay(500);\n}`,
    requiredComponentIds: ['resistor-220', 'led-5mm-cobalt'],
    minWiredComponents: 2,
    requireNoErrors: true,
    requireActiveSimulation: true,
    requiredCodePatterns: ['pinMode', 'digitalWrite'],
    passCriteria: [
      '220Ω resistor + LED present on bench',
      'Both parts wired with zero short/over-voltage errors',
      'Firmware defines pinMode & digitalWrite',
      'Simulation energized (Run or Step active)',
    ],
    passCriteriaVi: [
      'Có điện trở 220Ω và LED trên bàn mạch',
      'Cả 2 linh kiện đều nối dây đúng và không có lỗi ngắn mạch',
      'Code có cấu hình pinMode & digitalWrite',
      'Trình mô phỏng đang chạy (Run hoặc Step)',
    ],
    badgeId: 'badge-ohm-guardian',
  },
  {
    id: 'lab-02-sensors',
    stageId: '02-sensors',
    stageOrder: 2,
    title: 'Lab 02: 3.3V BME280 Environmental Acquisition on ESP32',
    titleVi: 'Bài Lab 02: Đọc Cảm Biến BME280 Chuẩn 3.3V Trên ESP32',
    summary: 'Wire the BME280 strictly to the ESP32 3V3 rail and I2C GPIO21/22 pins, then run telemetry.',
    summaryVi: 'Nối cảm biến BME280 đúng nguồn 3V3 và chân I2C GPIO21/22 của ESP32 rồi chạy mô phỏng.',
    mcuId: 'esp32-wroom-32',
    presetComponents: [
      { instanceId: 'lab_bme', componentId: 'bme280-sensor', x: 520, y: 140 },
    ],
    presetWires: [
      { id: 'lw1', fromNode: 'mcu', fromPin: '3V3', toNode: 'lab_bme', toPin: 'VCC', color: '#dc2626' },
      { id: 'lw2', fromNode: 'mcu', fromPin: 'GND', toNode: 'lab_bme', toPin: 'GND', color: '#1e293b' },
      { id: 'lw3', fromNode: 'mcu', fromPin: 'GPIO21', toNode: 'lab_bme', toPin: 'SDA', color: '#059669' },
      { id: 'lw4', fromNode: 'mcu', fromPin: 'GPIO22', toNode: 'lab_bme', toPin: 'SCL', color: '#7c3aed' },
    ],
    starterCode: `#include <Wire.h>\nvoid setup() {\n  Serial.begin(115200);\n  Wire.begin(21, 22);\n}\nvoid loop() {\n  Serial.println("BME280 3.3V Readout Nominal");\n  delay(1000);\n}`,
    requiredComponentIds: ['bme280-sensor'],
    minWiredComponents: 1,
    requireNoErrors: true,
    requireActiveSimulation: true,
    requiredCodePatterns: ['Wire'],
    passCriteria: [
      'BME280 sensor placed and wired cleanly to 3V3',
      'Zero over-voltage errors',
      'Wire I2C bus initialized in firmware',
      'Simulation energized and reading telemetry',
    ],
    passCriteriaVi: [
      'Cảm biến BME280 được đặt và cấp nguồn 3V3 đúng chuẩn',
      'Không có lỗi quá áp',
      'Code khởi tạo giao tiếp I2C Wire',
      'Mô phỏng đang chạy và xuất dữ liệu cảm biến',
    ],
    badgeId: 'badge-sensor-architect',
  },
  {
    id: 'lab-03-motors',
    stageId: '03-motors',
    stageOrder: 3,
    title: 'Lab 03: PWM Servo & TB6612FNG Motor Drive',
    titleVi: 'Bài Lab 03: Điều Khiển Servo PWM & Mạch Cầu H TB6612FNG',
    summary: 'Energize an SG90 servo + 10kΩ potentiometer setpoint on UNO R3 and observe PWM sweep.',
    summaryVi: 'Cấp nguồn và chạy điều khiển góc Servo SG90 theo biến trở 10kΩ trên Arduino UNO R3.',
    mcuId: 'arduino-uno-r3',
    presetComponents: [
      { instanceId: 'lab_pot', componentId: 'potentiometer-10k', x: 470, y: 110 },
      { instanceId: 'lab_srv', componentId: 'sg90-servo', x: 640, y: 240 },
    ],
    presetWires: [
      { id: 'lw1', fromNode: 'mcu', fromPin: '5V', toNode: 'lab_pot', toPin: 'VCC', color: '#dc2626' },
      { id: 'lw2', fromNode: 'mcu', fromPin: 'GND', toNode: 'lab_pot', toPin: 'GND', color: '#1e293b' },
      { id: 'lw3', fromNode: 'lab_pot', fromPin: 'WIPER', toNode: 'mcu', toPin: 'A0', color: '#d97706' },
      { id: 'lw4', fromNode: 'mcu', fromPin: '5V', toNode: 'lab_srv', toPin: 'VCC', color: '#dc2626' },
      { id: 'lw5', fromNode: 'mcu', fromPin: 'GND', toNode: 'lab_srv', toPin: 'GND', color: '#1e293b' },
      { id: 'lw6', fromNode: 'mcu', fromPin: 'D9', toNode: 'lab_srv', toPin: 'PWM', color: '#2563eb' },
    ],
    starterCode: `#include <Servo.h>\nServo actuator;\nvoid setup() {\n  actuator.attach(9);\n}\nvoid loop() {\n  int deg = map(analogRead(A0), 0, 1023, 0, 180);\n  actuator.write(deg);\n  delay(20);\n}`,
    requiredComponentIds: ['potentiometer-10k', 'sg90-servo'],
    minWiredComponents: 2,
    requireNoErrors: true,
    requireActiveSimulation: true,
    requiredCodePatterns: ['Servo', 'write'],
    passCriteria: [
      'Potentiometer and SG90 servo present',
      '5V rail & D9 PWM signal wired cleanly',
      'Servo PWM mapping logic in code',
      'Simulation energized',
    ],
    passCriteriaVi: [
      'Có biến trở 10kΩ và Servo SG90 trên mạch',
      'Nguồn 5V và tín hiệu PWM chân D9 nối đúng',
      'Code sử dụng thư viện Servo',
      'Mô phỏng đang chạy',
    ],
    badgeId: 'badge-motor-commander',
  },
  {
    id: 'lab-04-i2c',
    stageId: '04-comm',
    stageOrder: 4,
    title: 'Lab 04: Shared I2C Bus (BME280 + SSD1306 OLED)',
    titleVi: 'Bài Lab 04: Chia Sẻ Bus I2C (BME280 + Màn Hình OLED SSD1306)',
    summary: 'Verify dual I2C devices sharing GPIO21 (SDA) and GPIO22 (SCL) on ESP32 without address conflict.',
    summaryVi: 'Chạy 2 thiết bị I2C dùng chung GPIO21 (SDA) và GPIO22 (SCL) trên ESP32.',
    mcuId: 'esp32-wroom-32',
    presetComponents: [
      { instanceId: 'lab_bme', componentId: 'bme280-sensor', x: 520, y: 90 },
      { instanceId: 'lab_oled', componentId: 'oled-ssd1306', x: 520, y: 250 },
    ],
    presetWires: [
      { id: 'lw1', fromNode: 'mcu', fromPin: '3V3', toNode: 'lab_bme', toPin: 'VCC', color: '#dc2626' },
      { id: 'lw2', fromNode: 'mcu', fromPin: 'GND', toNode: 'lab_bme', toPin: 'GND', color: '#1e293b' },
      { id: 'lw3', fromNode: 'mcu', fromPin: 'GPIO21', toNode: 'lab_bme', toPin: 'SDA', color: '#059669' },
      { id: 'lw4', fromNode: 'mcu', fromPin: 'GPIO22', toNode: 'lab_bme', toPin: 'SCL', color: '#7c3aed' },
      { id: 'lw5', fromNode: 'mcu', fromPin: '3V3', toNode: 'lab_oled', toPin: 'VCC', color: '#dc2626' },
      { id: 'lw6', fromNode: 'mcu', fromPin: 'GND', toNode: 'lab_oled', toPin: 'GND', color: '#1e293b' },
      { id: 'lw7', fromNode: 'mcu', fromPin: 'GPIO21', toNode: 'lab_oled', toPin: 'SDA', color: '#059669' },
      { id: 'lw8', fromNode: 'mcu', fromPin: 'GPIO22', toNode: 'lab_oled', toPin: 'SCL', color: '#7c3aed' },
    ],
    starterCode: `#include <Wire.h>\nvoid setup() {\n  Wire.begin(21, 22);\n  Serial.begin(115200);\n}\nvoid loop() {\n  Serial.println("I2C 0x76 + 0x3C Active");\n  delay(500);\n}`,
    requiredComponentIds: ['bme280-sensor', 'oled-ssd1306'],
    minWiredComponents: 2,
    requireNoErrors: true,
    requireActiveSimulation: true,
    requiredCodePatterns: ['Wire.begin'],
    passCriteria: [
      'BME280 (0x76) + SSD1306 OLED (0x3C) present',
      'Both powered at 3V3 & sharing SDA/SCL',
      'Wire.begin() initialized',
      'Live OLED telemetry active in simulation',
    ],
    passCriteriaVi: [
      'Có cả BME280 (0x76) và OLED SSD1306 (0x3C)',
      'Đều cấp nguồn 3V3 và dùng chung SDA/SCL',
      'Có gọi Wire.begin() trong code',
      'Màn hình OLED hiển thị thông số khi mô phỏng chạy',
    ],
    badgeId: 'badge-bus-master',
  },
  {
    id: 'lab-05-interrupts',
    stageId: '05-interrupts',
    stageOrder: 5,
    title: 'Lab 05: Edge-Triggered Hardware Interrupt (INT0)',
    titleVi: 'Bài Lab 05: Ngắt Cứng Cạnh Lên Hardware Interrupt (INT0)',
    summary: 'Wire a push button to D2 (INT0) and LED through 220Ω on D13 using attachInterrupt.',
    summaryVi: 'Nối nút nhấn vào chân ngắt D2 (INT0) điều khiển LED D13 dùng attachInterrupt.',
    mcuId: 'arduino-uno-r3',
    presetComponents: [
      { instanceId: 'lab_btn', componentId: 'push-button', x: 470, y: 230 },
      { instanceId: 'lab_res', componentId: 'resistor-220', x: 470, y: 100 },
      { instanceId: 'lab_led', componentId: 'led-5mm-cobalt', x: 640, y: 100 },
    ],
    presetWires: [
      { id: 'lw1', fromNode: 'mcu', fromPin: '5V', toNode: 'lab_btn', toPin: 'IN', color: '#dc2626' },
      { id: 'lw2', fromNode: 'lab_btn', fromPin: 'OUT', toNode: 'mcu', toPin: 'D2', color: '#059669' },
      { id: 'lw3', fromNode: 'mcu', fromPin: 'D13', toNode: 'lab_res', toPin: 'P1', color: '#2563eb' },
      { id: 'lw4', fromNode: 'lab_res', fromPin: 'P2', toNode: 'lab_led', toPin: 'ANODE', color: '#2563eb' },
      { id: 'lw5', fromNode: 'lab_led', fromPin: 'CATHODE', toNode: 'mcu', toPin: 'GND', color: '#1e293b' },
    ],
    starterCode: `volatile bool flag = false;\nvoid onEdge() { flag = !flag; }\nvoid setup() {\n  pinMode(13, OUTPUT);\n  attachInterrupt(digitalPinToInterrupt(2), onEdge, RISING);\n}\nvoid loop() {\n  digitalWrite(13, flag);\n}`,
    requiredComponentIds: ['push-button', 'resistor-220', 'led-5mm-cobalt'],
    minWiredComponents: 3,
    requireNoErrors: true,
    requireActiveSimulation: true,
    requiredCodePatterns: ['attachInterrupt', 'volatile'],
    passCriteria: [
      'Push button, 220Ω resistor, and LED wired',
      'Firmware uses volatile flag + attachInterrupt()',
      'Zero wiring faults',
      'Simulation energized',
    ],
    passCriteriaVi: [
      'Đủ nút nhấn, điện trở 220Ω và LED đã nối dây',
      'Code dùng biến volatile và attachInterrupt()',
      'Không có lỗi mạch điện',
      'Mô phỏng đang chạy',
    ],
    badgeId: 'badge-isr-engineer',
  },
  {
    id: 'lab-06-rtos',
    stageId: '06-rtos',
    stageOrder: 6,
    title: 'Lab 06: FreeRTOS Deterministic 100Hz Control Task',
    titleVi: 'Bài Lab 06: Tác Vụ FreeRTOS Chuẩn 100Hz Không Chặn CPU',
    summary: 'Run a dual-core ESP32 telemetry OLED node with vTaskDelayUntil scheduling.',
    summaryVi: 'Chạy hệ thống FreeRTOS đa tác vụ trên ESP32 với màn hình OLED bằng vTaskDelayUntil.',
    mcuId: 'esp32-wroom-32',
    presetComponents: [
      { instanceId: 'lab_oled', componentId: 'oled-ssd1306', x: 520, y: 140 },
    ],
    presetWires: [
      { id: 'lw1', fromNode: 'mcu', fromPin: '3V3', toNode: 'lab_oled', toPin: 'VCC', color: '#dc2626' },
      { id: 'lw2', fromNode: 'mcu', fromPin: 'GND', toNode: 'lab_oled', toPin: 'GND', color: '#1e293b' },
      { id: 'lw3', fromNode: 'mcu', fromPin: 'GPIO21', toNode: 'lab_oled', toPin: 'SDA', color: '#059669' },
      { id: 'lw4', fromNode: 'mcu', fromPin: 'GPIO22', toNode: 'lab_oled', toPin: 'SCL', color: '#7c3aed' },
    ],
    starterCode: `void vControlTask(void *pv) {\n  TickType_t lastWake = xTaskGetTickCount();\n  for (;;) {\n    vTaskDelayUntil(&lastWake, pdMS_TO_TICKS(10));\n  }\n}\nvoid setup() {\n  xTaskCreatePinnedToCore(vControlTask, "ctrl", 4096, NULL, 2, NULL, 1);\n}\nvoid loop() {}`,
    requiredComponentIds: ['oled-ssd1306'],
    minWiredComponents: 1,
    requireNoErrors: true,
    requireActiveSimulation: true,
    requiredCodePatterns: ['vTaskDelayUntil', 'xTaskCreate'],
    passCriteria: [
      'ESP32 + OLED display wired cleanly',
      'Uses xTaskCreate* & vTaskDelayUntil()',
      'Zero short/voltage faults',
      'Simulation running',
    ],
    passCriteriaVi: [
      'ESP32 và OLED SSD1306 nối đúng chân',
      'Code dùng xTaskCreate* và vTaskDelayUntil()',
      'Không có lỗi chập/quá áp',
      'Mô phỏng đang hoạt động',
    ],
    badgeId: 'badge-isr-engineer',
  },
  {
    id: 'lab-07-mqtt',
    stageId: '07-iot',
    stageOrder: 7,
    title: 'Lab 07: ESP32 MQTT Environmental Telemetry Node',
    titleVi: 'Bài Lab 07: Trạm Quan Trắc IoT Gửi Dữ Liệu Qua MQTT',
    summary: 'Combine DHT22 + OLED display with MQTT publish & Last Will configuration on ESP32.',
    summaryVi: 'Kết hợp cảm biến DHT22 và màn hình OLED xuất dữ liệu MQTT kèm cấu hình Last Will.',
    mcuId: 'esp32-wroom-32',
    presetComponents: [
      { instanceId: 'lab_dht', componentId: 'dht22-sensor', x: 520, y: 95 },
      { instanceId: 'lab_oled', componentId: 'oled-ssd1306', x: 520, y: 245 },
    ],
    presetWires: [
      { id: 'lw1', fromNode: 'mcu', fromPin: '3V3', toNode: 'lab_dht', toPin: 'VCC', color: '#dc2626' },
      { id: 'lw2', fromNode: 'mcu', fromPin: 'GND', toNode: 'lab_dht', toPin: 'GND', color: '#1e293b' },
      { id: 'lw3', fromNode: 'lab_dht', fromPin: 'DATA', toNode: 'mcu', toPin: 'GPIO4', color: '#059669' },
      { id: 'lw4', fromNode: 'mcu', fromPin: '3V3', toNode: 'lab_oled', toPin: 'VCC', color: '#dc2626' },
      { id: 'lw5', fromNode: 'mcu', fromPin: 'GND', toNode: 'lab_oled', toPin: 'GND', color: '#1e293b' },
      { id: 'lw6', fromNode: 'mcu', fromPin: 'GPIO21', toNode: 'lab_oled', toPin: 'SDA', color: '#059669' },
      { id: 'lw7', fromNode: 'mcu', fromPin: 'GPIO22', toNode: 'lab_oled', toPin: 'SCL', color: '#7c3aed' },
    ],
    starterCode: `#include <WiFi.h>\n#include <PubSubClient.h>\nWiFiClient net;\nPubSubClient mqtt(net);\nvoid setup() {\n  mqtt.setServer("broker.emqx.io", 1883);\n}\nvoid loop() {\n  mqtt.publish("lab/node1/telemetry", "{\\"ok\\":true}");\n  delay(2000);\n}`,
    requiredComponentIds: ['dht22-sensor', 'oled-ssd1306'],
    minWiredComponents: 2,
    requireNoErrors: true,
    requireActiveSimulation: true,
    requiredCodePatterns: ['mqtt', 'publish'],
    passCriteria: [
      'DHT22 + OLED powered & wired cleanly',
      'Firmware configures MQTT publish telemetry',
      'Zero rail errors',
      'Simulation energized',
    ],
    passCriteriaVi: [
      'DHT22 và OLED nối dây đầy đủ',
      'Code cấu hình gửi gói tin MQTT publish',
      'Không có lỗi điện áp',
      'Mô phỏng đang chạy',
    ],
    badgeId: 'badge-sensor-architect',
  },
  {
    id: 'lab-08-mechatronics-pid',
    stageId: '08-mechatronics',
    stageOrder: 8,
    title: 'Lab 08: Mechatronics Closed-Loop PID Motor & Encoder Bench',
    titleVi: 'Bài Lab 08: Cơ Điện Tử — Điều Khiển Vị Trí PID Với Encoder & TB6612FNG',
    summary: 'Wire a 600 PPR quadrature encoder and TB6612FNG MOSFET motor driver to ESP32-S3 and run closed-loop PID.',
    summaryVi: 'Ghép Encoder quang 600 xung với mạch cầu H TB6612FNG trên ESP32-S3 để khép vòng điều khiển PID.',
    mcuId: 'esp32-s3',
    presetComponents: [
      { instanceId: 'lab_enc', componentId: 'rotary-encoder', x: 500, y: 95 },
      { instanceId: 'lab_drv', componentId: 'tb6612-motor-driver', x: 500, y: 245 },
    ],
    presetWires: [
      { id: 'lw1', fromNode: 'mcu', fromPin: '3V3', toNode: 'lab_enc', toPin: 'VCC', color: '#dc2626' },
      { id: 'lw2', fromNode: 'mcu', fromPin: 'GND', toNode: 'lab_enc', toPin: 'GND', color: '#1e293b' },
      { id: 'lw3', fromNode: 'lab_enc', fromPin: 'CH_A', toNode: 'mcu', toPin: 'GPIO10', color: '#059669' },
      { id: 'lw4', fromNode: 'lab_enc', fromPin: 'CH_B', toNode: 'mcu', toPin: 'GPIO11', color: '#7c3aed' },
      { id: 'lw5', fromNode: 'mcu', fromPin: '3V3', toNode: 'lab_drv', toPin: 'VCC', color: '#dc2626' },
      { id: 'lw6', fromNode: 'mcu', fromPin: 'GND', toNode: 'lab_drv', toPin: 'GND', color: '#1e293b' },
      { id: 'lw7', fromNode: 'mcu', fromPin: 'GPIO12', toNode: 'lab_drv', toPin: 'IN1', color: '#2563eb' },
      { id: 'lw8', fromNode: 'mcu', fromPin: 'GPIO14', toNode: 'lab_drv', toPin: 'ENA', color: '#d97706' },
    ],
    starterCode: `// Closed-Loop PID Motor Position Controller (600 PPR Encoder + TB6612FNG)
volatile long encoderTicks = 0;
float kp = 1.8f, ki = 0.25f, kd = 0.42f;
float integral = 0.0f, prevErr = 0.0f;

void IRAM_ATTR onEncoderA() {
  encoderTicks += digitalRead(11) ? 1 : -1;
}

void setup() {
  Serial.begin(115200);
  pinMode(10, INPUT_PULLUP);
  pinMode(11, INPUT_PULLUP);
  pinMode(12, OUTPUT);
  pinMode(14, OUTPUT);
  attachInterrupt(digitalPinToInterrupt(10), onEncoderA, RISING);
}

void loop() {
  long setpoint = 1200; // 2 revolutions @ 600 PPR
  float err = setpoint - encoderTicks;
  integral = constrain(integral + err * 0.01f, -200.0f, 200.0f);
  float deriv = (err - prevErr) / 0.01f;
  float u = kp * err + ki * integral + kd * deriv;
  prevErr = err;
  digitalWrite(12, u >= 0 ? HIGH : LOW);
  analogWrite(14, constrain((int)abs(u), 0, 255));
  delay(10);
}`,
    requiredComponentIds: ['rotary-encoder', 'tb6612-motor-driver'],
    minWiredComponents: 2,
    requireNoErrors: true,
    requireActiveSimulation: true,
    requiredCodePatterns: ['encoderTicks', 'kp'],
    passCriteria: [
      'Quadrature Encoder + TB6612FNG motor driver present',
      'Both wired cleanly on 3.3V logic with zero errors',
      'Firmware implements PID gain + encoder ISR',
      'Closed-loop motor simulation energized',
    ],
    passCriteriaVi: [
      'Có Encoder quang 600 PPR và cầu H TB6612FNG trên mạch',
      'Cả 2 nối dây đúng chuẩn 3.3V và không có lỗi',
      'Code cài đặt vòng lặp PID + ngắt đọc Encoder',
      'Mô phỏng vòng kín đang hoạt động',
    ],
    badgeId: 'badge-mechatronics-pro',
  },
];

export function getLabChallengeById(id: string): SimulatorLabChallenge | undefined {
  return SIMULATOR_LABS.find((l) => l.id === id);
}

export function evaluateLabChallenge(
  challenge: SimulatorLabChallenge,
  _mcu: MicrocontrollerSpec,
  placedComponents: PlacedComponent[],
  wires: WireConnection[],
  snapshot: SimulationSnapshot,
  code: string
): LabEvaluationResult {
  const placedIds = new Set(placedComponents.map((p) => p.componentId));
  const hasRequiredParts = challenge.requiredComponentIds.every((id) => placedIds.has(id));

  const wiredInstanceCount = placedComponents.filter((p) =>
    wires.some((w) => w.fromNode === p.instanceId || w.toNode === p.instanceId)
  ).length;
  const hasMinWiring = wiredInstanceCount >= challenge.minWiredComponents;

  const errorCount = snapshot.diagnostics.filter((d) => d.severity === 'error').length;
  const noErrors = !challenge.requireNoErrors || errorCount === 0;

  const simActive = !challenge.requireActiveSimulation || snapshot.running;

  const patterns = challenge.requiredCodePatterns ?? [];
  const lowerCode = code.toLowerCase();
  const codeOk = patterns.every((pat) => lowerCode.includes(pat.toLowerCase()));

  const checks = [
    {
      id: 'parts',
      label: challenge.passCriteria[0] ?? 'Required hardware components placed',
      labelVi: challenge.passCriteriaVi[0] ?? 'Đã đặt đủ linh kiện yêu cầu',
      passed: hasRequiredParts && hasMinWiring,
    },
    {
      id: 'erc',
      label: challenge.passCriteria[1] ?? 'Zero electrical fault errors',
      labelVi: challenge.passCriteriaVi[1] ?? 'Không có lỗi chập hoặc quá áp',
      passed: noErrors,
    },
    {
      id: 'code',
      label: challenge.passCriteria[2] ?? 'Firmware logic matches lab requirement',
      labelVi: challenge.passCriteriaVi[2] ?? 'Firmware đạt yêu cầu bài tập',
      passed: codeOk,
    },
    {
      id: 'sim',
      label: challenge.passCriteria[3] ?? 'Simulation energized and running',
      labelVi: challenge.passCriteriaVi[3] ?? 'Đã chạy mô phỏng mạch',
      passed: simActive,
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const passed = checks.every((c) => c.passed);
  const scorePct = Math.round((passedCount / checks.length) * 100);

  return { passed, checks, scorePct };
}
