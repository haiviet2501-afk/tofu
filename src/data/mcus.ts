import { MicrocontrollerSpec } from '../types/iot';

export const MICROCONTROLLERS: MicrocontrollerSpec[] = [
  {
    id: 'arduino-uno-r3',
    name: 'Arduino UNO R3 (ATmega328P)',
    shortName: 'Arduino UNO R3',
    family: 'Arduino',
    architecture: '8-bit AVR RISC',
    clockMHz: 16,
    flashMemory: '32 KB',
    sram: '2 KB',
    operatingVoltage: 5,
    gpioLogicMaxVoltage: 5,
    connectivity: ['USB-B Serial', 'UART', 'I2C', 'SPI'],
    interfaces: ['14 Digital I/O (6 PWM)', '6 Analog Inputs (10-bit)', 'Hardware UART'],
    language: 'Arduino C++',
    priceUsd: 24.5,
    stock: 142,
    sku: 'MCU-UNO-R3',
    summary: 'Industry-standard 5V prototyping board ideal for deterministic timing, motor drivers, and beginner-to-intermediate hardware validation.',
    pins: [
      { id: '5V', label: '5V', side: 'left', index: 0, type: 'power-5v', voltage: 5 },
      { id: '3V3', label: '3.3V', side: 'left', index: 1, type: 'power-3v3', voltage: 3.3 },
      { id: 'GND', label: 'GND', side: 'left', index: 2, type: 'gnd', voltage: 0 },
      { id: 'A0', label: 'A0', side: 'left', index: 3, type: 'analog', voltage: 5 },
      { id: 'A1', label: 'A1', side: 'left', index: 4, type: 'analog', voltage: 5 },
      { id: 'A4', label: 'A4/SDA', side: 'left', index: 5, type: 'i2c-sda', voltage: 5 },
      { id: 'A5', label: 'A5/SCL', side: 'left', index: 6, type: 'i2c-scl', voltage: 5 },
      { id: 'D2', label: 'D2', side: 'right', index: 0, type: 'gpio', voltage: 5 },
      { id: 'D3', label: 'D3~', side: 'right', index: 1, type: 'pwm', voltage: 5 },
      { id: 'D5', label: 'D5~', side: 'right', index: 2, type: 'pwm', voltage: 5 },
      { id: 'D7', label: 'D7', side: 'right', index: 3, type: 'gpio', voltage: 5 },
      { id: 'D9', label: 'D9~', side: 'right', index: 4, type: 'pwm', voltage: 5 },
      { id: 'D10', label: 'D10/SS', side: 'right', index: 5, type: 'spi', voltage: 5 },
      { id: 'D13', label: 'D13/LED', side: 'right', index: 6, type: 'gpio', voltage: 5 },
    ],
    defaultCode: `// Arduino UNO R3 — Environmental & Actuator Loop
#include <Servo.h>

const int TRIG_PIN = 9;
const int ECHO_PIN = 7;
const int LED_PIN  = 13;

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  Serial.println("UNO R3 Telemetry: Nominal 5V Rail");
  delay(500);
  digitalWrite(LED_PIN, LOW);
  delay(500);
}`,
  },
  {
    id: 'esp32-wroom-32',
    name: 'ESP32-WROOM-32 DevKit v1',
    shortName: 'ESP32 DevKit v1',
    family: 'Espressif',
    architecture: 'Dual-Core Xtensa LX6 32-bit',
    clockMHz: 240,
    flashMemory: '4 MB',
    sram: '520 KB',
    operatingVoltage: 3.3,
    gpioLogicMaxVoltage: 3.3,
    connectivity: ['Wi-Fi 802.11 b/g/n', 'Bluetooth 4.2 BLE', 'I2C', 'SPI', 'UART', 'CAN'],
    interfaces: ['30 GPIO', '18x 12-bit ADC', '2x 8-bit DAC', '16 PWM Channels'],
    language: 'Arduino C++ / ESP-IDF',
    priceUsd: 9.8,
    stock: 310,
    sku: 'MCU-ESP32-WROOM',
    summary: 'Dual-core wireless SoC with integrated Wi-Fi, BLE, hardware crypto, and ultra-deep sleep modes for connected IoT nodes.',
    pins: [
      { id: 'VIN', label: '5V/VIN', side: 'left', index: 0, type: 'power-5v', voltage: 5 },
      { id: '3V3', label: '3V3', side: 'left', index: 1, type: 'power-3v3', voltage: 3.3 },
      { id: 'GND', label: 'GND', side: 'left', index: 2, type: 'gnd', voltage: 0 },
      { id: 'GPIO34', label: 'GPIO34/ADC', side: 'left', index: 3, type: 'analog', voltage: 3.3 },
      { id: 'GPIO35', label: 'GPIO35/ADC', side: 'left', index: 4, type: 'analog', voltage: 3.3 },
      { id: 'GPIO21', label: 'GPIO21/SDA', side: 'left', index: 5, type: 'i2c-sda', voltage: 3.3 },
      { id: 'GPIO22', label: 'GPIO22/SCL', side: 'left', index: 6, type: 'i2c-scl', voltage: 3.3 },
      { id: 'GPIO2', label: 'GPIO2/LED', side: 'right', index: 0, type: 'gpio', voltage: 3.3 },
      { id: 'GPIO4', label: 'GPIO4', side: 'right', index: 1, type: 'gpio', voltage: 3.3 },
      { id: 'GPIO5', label: 'GPIO5/SS', side: 'right', index: 2, type: 'spi', voltage: 3.3 },
      { id: 'GPIO13', label: 'GPIO13/PWM', side: 'right', index: 3, type: 'pwm', voltage: 3.3 },
      { id: 'GPIO18', label: 'GPIO18/SCK', side: 'right', index: 4, type: 'spi', voltage: 3.3 },
      { id: 'GPIO19', label: 'GPIO19/MISO', side: 'right', index: 5, type: 'spi', voltage: 3.3 },
      { id: 'GPIO23', label: 'GPIO23/MOSI', side: 'right', index: 6, type: 'spi', voltage: 3.3 },
    ],
    defaultCode: `// ESP32-WROOM-32 — Wi-Fi Telemetry & I2C Node
#include <WiFi.h>
#include <Wire.h>

const char* SSID = "CircuitForge_Lab";
const int STATUS_LED = 2;

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  pinMode(STATUS_LED, OUTPUT);
  Serial.println("ESP32 Dual-Core Node Booted @ 240MHz");
}

void loop() {
  digitalWrite(STATUS_LED, !digitalRead(STATUS_LED));
  Serial.println("MQTT Heartbeat: 3.3V Logic Nominal");
  delay(1000);
}`,
  },
  {
    id: 'esp32-s3',
    name: 'ESP32-S3-DevKitC-1 (AI Vector)',
    shortName: 'ESP32-S3',
    family: 'Espressif',
    architecture: 'Dual-Core Xtensa LX7 + Vector SIMD',
    clockMHz: 240,
    flashMemory: '8 MB + 8 MB PSRAM',
    sram: '512 KB',
    operatingVoltage: 3.3,
    gpioLogicMaxVoltage: 3.3,
    connectivity: ['Wi-Fi 802.11n', 'BLE 5.0 Mesh', 'USB OTG'],
    interfaces: ['45 GPIO', 'USB-C Native', 'LCD/Camera DVP', '20x ADC'],
    language: 'ESP-IDF / Arduino C++ / MicroPython',
    priceUsd: 13.5,
    stock: 195,
    sku: 'MCU-ESP32-S3',
    summary: 'Edge AI & HMI powerhouse with SIMD vector acceleration, native USB OTG, and 8MB PSRAM for TinyML and camera pipelines.',
    pins: [
      { id: '5V', label: '5V', side: 'left', index: 0, type: 'power-5v', voltage: 5 },
      { id: '3V3', label: '3V3', side: 'left', index: 1, type: 'power-3v3', voltage: 3.3 },
      { id: 'GND', label: 'GND', side: 'left', index: 2, type: 'gnd', voltage: 0 },
      { id: 'GPIO1', label: 'GPIO1/ADC', side: 'left', index: 3, type: 'analog', voltage: 3.3 },
      { id: 'GPIO8', label: 'GPIO8/SDA', side: 'left', index: 4, type: 'i2c-sda', voltage: 3.3 },
      { id: 'GPIO9', label: 'GPIO9/SCL', side: 'left', index: 5, type: 'i2c-scl', voltage: 3.3 },
      { id: 'GPIO10', label: 'GPIO10/SS', side: 'right', index: 0, type: 'spi', voltage: 3.3 },
      { id: 'GPIO11', label: 'GPIO11/MOSI', side: 'right', index: 1, type: 'spi', voltage: 3.3 },
      { id: 'GPIO12', label: 'GPIO12/SCK', side: 'right', index: 2, type: 'spi', voltage: 3.3 },
      { id: 'GPIO14', label: 'GPIO14/PWM', side: 'right', index: 3, type: 'pwm', voltage: 3.3 },
      { id: 'GPIO48', label: 'GPIO48/RGB', side: 'right', index: 4, type: 'gpio', voltage: 3.3 },
    ],
    defaultCode: `// ESP32-S3 TinyML & USB-CDC Telemetry
#include <Arduino.h>

void setup() {
  Serial.begin(115200);
  pinMode(14, OUTPUT);
  Serial.println("ESP32-S3 Vector SIMD Ready");
}

void loop() {
  analogWrite(14, 128);
  delay(500);
}`,
  },
  {
    id: 'raspberry-pi-5',
    name: 'Raspberry Pi 5 (8GB Quad Cortex-A76)',
    shortName: 'Raspberry Pi 5',
    family: 'Raspberry Pi',
    architecture: 'Quad-Core ARM Cortex-A76 64-bit',
    clockMHz: 2400,
    flashMemory: 'microSD / PCIe NVMe',
    sram: '8 GB LPDDR4X',
    operatingVoltage: 3.3,
    gpioLogicMaxVoltage: 3.3,
    connectivity: ['Gigabit Ethernet', 'Wi-Fi 5', 'BLE 5.0', 'PCIe 2.0'],
    interfaces: ['40-Pin GPIO Header', 'Dual 4K HDMI', 'Dual MIPI CSI/DSI', 'RP1 I/O Controller'],
    language: 'Python (gpiozero) / C++ / Node.js',
    priceUsd: 80.0,
    stock: 64,
    sku: 'SBC-RPI5-8G',
    summary: 'Full Linux edge compute SBC with dedicated RP1 southbridge for high-speed computer vision, ROS 2 navigation, and local MQTT brokers.',
    pins: [
      { id: '5V', label: '5V (Pin 2)', side: 'left', index: 0, type: 'power-5v', voltage: 5 },
      { id: '3V3', label: '3V3 (Pin 1)', side: 'left', index: 1, type: 'power-3v3', voltage: 3.3 },
      { id: 'GND', label: 'GND (Pin 6)', side: 'left', index: 2, type: 'gnd', voltage: 0 },
      { id: 'GPIO2', label: 'GPIO2/SDA1', side: 'left', index: 3, type: 'i2c-sda', voltage: 3.3 },
      { id: 'GPIO3', label: 'GPIO3/SCL1', side: 'left', index: 4, type: 'i2c-scl', voltage: 3.3 },
      { id: 'GPIO14', label: 'GPIO14/TXD', side: 'left', index: 5, type: 'uart', voltage: 3.3 },
      { id: 'GPIO15', label: 'GPIO15/RXD', side: 'left', index: 6, type: 'uart', voltage: 3.3 },
      { id: 'GPIO17', label: 'GPIO17', side: 'right', index: 0, type: 'gpio', voltage: 3.3 },
      { id: 'GPIO18', label: 'GPIO18/PWM0', side: 'right', index: 1, type: 'pwm', voltage: 3.3 },
      { id: 'GPIO27', label: 'GPIO27', side: 'right', index: 2, type: 'gpio', voltage: 3.3 },
      { id: 'GPIO22', label: 'GPIO22', side: 'right', index: 3, type: 'gpio', voltage: 3.3 },
      { id: 'GPIO10', label: 'GPIO10/MOSI', side: 'right', index: 4, type: 'spi', voltage: 3.3 },
      { id: 'GPIO11', label: 'GPIO11/SCLK', side: 'right', index: 5, type: 'spi', voltage: 3.3 },
    ],
    defaultCode: `# Raspberry Pi 5 — Python gpiozero Edge Controller
from gpiozero import LED, Servo
from time import sleep

status_led = LED(17)
print("Raspberry Pi 5 RP1 GPIO Controller Online")

while True:
    status_led.toggle()
    sleep(0.5)`,
  },
  {
    id: 'raspberry-pi-4b',
    name: 'Raspberry Pi 4 Model B (4GB)',
    shortName: 'Raspberry Pi 4B',
    family: 'Raspberry Pi',
    architecture: 'Quad-Core ARM Cortex-A72 64-bit',
    clockMHz: 1800,
    flashMemory: 'microSD Boot',
    sram: '4 GB LPDDR4',
    operatingVoltage: 3.3,
    gpioLogicMaxVoltage: 3.3,
    connectivity: ['Gigabit Ethernet', 'Dual-Band Wi-Fi', 'BLE 5.0'],
    interfaces: ['40-Pin GPIO', '2x USB 3.0', '2x micro-HDMI'],
    language: 'Python / C++ / Docker',
    priceUsd: 55.0,
    stock: 92,
    sku: 'SBC-RPI4B-4G',
    summary: 'Reliable Linux SBC for home automation gateways, OctoPrint CNC servers, and multi-sensor dashboards.',
    pins: [
      { id: '5V', label: '5V', side: 'left', index: 0, type: 'power-5v', voltage: 5 },
      { id: '3V3', label: '3V3', side: 'left', index: 1, type: 'power-3v3', voltage: 3.3 },
      { id: 'GND', label: 'GND', side: 'left', index: 2, type: 'gnd', voltage: 0 },
      { id: 'GPIO2', label: 'GPIO2/SDA', side: 'left', index: 3, type: 'i2c-sda', voltage: 3.3 },
      { id: 'GPIO3', label: 'GPIO3/SCL', side: 'left', index: 4, type: 'i2c-scl', voltage: 3.3 },
      { id: 'GPIO17', label: 'GPIO17', side: 'right', index: 0, type: 'gpio', voltage: 3.3 },
      { id: 'GPIO18', label: 'GPIO18/PWM', side: 'right', index: 1, type: 'pwm', voltage: 3.3 },
      { id: 'GPIO23', label: 'GPIO23', side: 'right', index: 2, type: 'gpio', voltage: 3.3 },
      { id: 'GPIO24', label: 'GPIO24', side: 'right', index: 3, type: 'gpio', voltage: 3.3 },
    ],
    defaultCode: `# Raspberry Pi 4B — Sensor Gateway Service
import time
print("RPi 4B Edge Gateway Active")`,
  },
  {
    id: 'rpi-pico-w',
    name: 'Raspberry Pi Pico W (RP2040)',
    shortName: 'Pi Pico W',
    family: 'Raspberry Pi',
    architecture: 'Dual-Core ARM Cortex-M0+',
    clockMHz: 133,
    flashMemory: '2 MB QSPI',
    sram: '264 KB',
    operatingVoltage: 3.3,
    gpioLogicMaxVoltage: 3.3,
    connectivity: ['Wi-Fi 802.11n (CYW43439)', 'BLE 5.2'],
    interfaces: ['26 GPIO', '8 PIO State Machines', '3x 12-bit ADC', '16 PWM'],
    language: 'MicroPython / C++ Pico SDK',
    priceUsd: 6.5,
    stock: 420,
    sku: 'MCU-PICO-W',
    summary: 'Ultra-low-cost dual-core Cortex-M0+ with Programmable I/O (PIO) state machines for bit-banging custom protocols.',
    pins: [
      { id: 'VBUS', label: 'VBUS 5V', side: 'left', index: 0, type: 'power-5v', voltage: 5 },
      { id: '3V3', label: '3V3 OUT', side: 'left', index: 1, type: 'power-3v3', voltage: 3.3 },
      { id: 'GND', label: 'GND', side: 'left', index: 2, type: 'gnd', voltage: 0 },
      { id: 'GP26', label: 'GP26/ADC0', side: 'left', index: 3, type: 'analog', voltage: 3.3 },
      { id: 'GP4', label: 'GP4/SDA', side: 'left', index: 4, type: 'i2c-sda', voltage: 3.3 },
      { id: 'GP5', label: 'GP5/SCL', side: 'left', index: 5, type: 'i2c-scl', voltage: 3.3 },
      { id: 'GP15', label: 'GP15/PWM', side: 'right', index: 0, type: 'pwm', voltage: 3.3 },
      { id: 'GP16', label: 'GP16', side: 'right', index: 1, type: 'gpio', voltage: 3.3 },
      { id: 'GP17', label: 'GP17', side: 'right', index: 2, type: 'gpio', voltage: 3.3 },
      { id: 'GP18', label: 'GP18/SCK', side: 'right', index: 3, type: 'spi', voltage: 3.3 },
    ],
    defaultCode: `# Raspberry Pi Pico W — MicroPython PIO & Wi-Fi
from machine import Pin, PWM
import time

led = Pin("LED", Pin.OUT)
while True:
    led.toggle()
    time.sleep(0.5)`,
  },
  {
    id: 'arduino-nano-v3',
    name: 'Arduino Nano V3 (ATmega328P)',
    shortName: 'Arduino Nano',
    family: 'Arduino',
    architecture: '8-bit AVR RISC',
    clockMHz: 16,
    flashMemory: '32 KB',
    sram: '2 KB',
    operatingVoltage: 5,
    gpioLogicMaxVoltage: 5,
    connectivity: ['Mini/Type-C USB', 'UART', 'I2C', 'SPI'],
    interfaces: ['14 Digital I/O', '8 Analog Inputs', 'Breadboard Form Factor'],
    language: 'Arduino C++',
    priceUsd: 11.9,
    stock: 280,
    sku: 'MCU-NANO-V3',
    summary: 'Compact breadboard-friendly 5V AVR board ideal for wearable robotics, compact sensor nodes, and embedded servo controllers.',
    pins: [
      { id: '5V', label: '5V', side: 'left', index: 0, type: 'power-5v', voltage: 5 },
      { id: '3V3', label: '3V3', side: 'left', index: 1, type: 'power-3v3', voltage: 3.3 },
      { id: 'GND', label: 'GND', side: 'left', index: 2, type: 'gnd', voltage: 0 },
      { id: 'A0', label: 'A0', side: 'left', index: 3, type: 'analog', voltage: 5 },
      { id: 'A4', label: 'A4/SDA', side: 'left', index: 4, type: 'i2c-sda', voltage: 5 },
      { id: 'A5', label: 'A5/SCL', side: 'left', index: 5, type: 'i2c-scl', voltage: 5 },
      { id: 'D3', label: 'D3~', side: 'right', index: 0, type: 'pwm', voltage: 5 },
      { id: 'D6', label: 'D6~', side: 'right', index: 1, type: 'pwm', voltage: 5 },
      { id: 'D9', label: 'D9~', side: 'right', index: 2, type: 'pwm', voltage: 5 },
      { id: 'D13', label: 'D13', side: 'right', index: 3, type: 'gpio', voltage: 5 },
    ],
    defaultCode: `// Arduino Nano V3 Compact Controller
void setup() {
  Serial.begin(115200);
  pinMode(13, OUTPUT);
}
void loop() {
  digitalWrite(13, HIGH);
  delay(250);
  digitalWrite(13, LOW);
  delay(250);
}`,
  },
  {
    id: 'arduino-mega-2560',
    name: 'Arduino Mega 2560 Rev3',
    shortName: 'Arduino Mega 2560',
    family: 'Arduino',
    architecture: '8-bit AVR ATmega2560',
    clockMHz: 16,
    flashMemory: '256 KB',
    sram: '8 KB',
    operatingVoltage: 5,
    gpioLogicMaxVoltage: 5,
    connectivity: ['4x Hardware UART', 'I2C', 'SPI'],
    interfaces: ['54 Digital I/O', '16 Analog Inputs', '15 PWM Channels'],
    language: 'Arduino C++',
    priceUsd: 42.0,
    stock: 76,
    sku: 'MCU-MEGA-2560',
    summary: 'High pin-count 5V workhorse built for 3D printers (RAMPS), CNC machines, and multi-axis robotic manipulators.',
    pins: [
      { id: '5V', label: '5V', side: 'left', index: 0, type: 'power-5v', voltage: 5 },
      { id: '3V3', label: '3V3', side: 'left', index: 1, type: 'power-3v3', voltage: 3.3 },
      { id: 'GND', label: 'GND', side: 'left', index: 2, type: 'gnd', voltage: 0 },
      { id: 'A0', label: 'A0', side: 'left', index: 3, type: 'analog', voltage: 5 },
      { id: 'SDA', label: 'D20/SDA', side: 'left', index: 4, type: 'i2c-sda', voltage: 5 },
      { id: 'SCL', label: 'D21/SCL', side: 'left', index: 5, type: 'i2c-scl', voltage: 5 },
      { id: 'D5', label: 'D5~', side: 'right', index: 0, type: 'pwm', voltage: 5 },
      { id: 'D9', label: 'D9~', side: 'right', index: 1, type: 'pwm', voltage: 5 },
      { id: 'D11', label: 'D11~', side: 'right', index: 2, type: 'pwm', voltage: 5 },
      { id: 'D13', label: 'D13', side: 'right', index: 3, type: 'gpio', voltage: 5 },
    ],
    defaultCode: `// Arduino Mega 2560 — Multi-Axis Stepper & CNC Host
void setup() {
  Serial.begin(115200);
  Serial.println("Mega 2560 54-Pin Controller Ready");
}
void loop() {}`,
  },
  {
    id: 'esp8266-nodemcu',
    name: 'ESP8266 NodeMCU v3 (Lua/Arduino)',
    shortName: 'ESP8266 NodeMCU',
    family: 'Espressif',
    architecture: '32-bit Xtensa L106',
    clockMHz: 80,
    flashMemory: '4 MB',
    sram: '160 KB',
    operatingVoltage: 3.3,
    gpioLogicMaxVoltage: 3.3,
    connectivity: ['Wi-Fi 802.11 b/g/n', 'UART', 'I2C', 'SPI'],
    interfaces: ['11 GPIO', '1x 10-bit ADC', 'PWM'],
    language: 'Arduino C++ / MicroPython',
    priceUsd: 4.9,
    stock: 510,
    sku: 'MCU-ESP8266-NM',
    summary: 'Economical Wi-Fi microcontroller suited for single-purpose smart switches, relays, and MQTT sensor telemetry.',
    pins: [
      { id: 'VIN', label: 'VIN 5V', side: 'left', index: 0, type: 'power-5v', voltage: 5 },
      { id: '3V3', label: '3V3', side: 'left', index: 1, type: 'power-3v3', voltage: 3.3 },
      { id: 'GND', label: 'GND', side: 'left', index: 2, type: 'gnd', voltage: 0 },
      { id: 'A0', label: 'A0/ADC', side: 'left', index: 3, type: 'analog', voltage: 3.3 },
      { id: 'D2', label: 'D2/SDA', side: 'left', index: 4, type: 'i2c-sda', voltage: 3.3 },
      { id: 'D1', label: 'D1/SCL', side: 'left', index: 5, type: 'i2c-scl', voltage: 3.3 },
      { id: 'D5', label: 'D5/PWM', side: 'right', index: 0, type: 'pwm', voltage: 3.3 },
      { id: 'D6', label: 'D6', side: 'right', index: 1, type: 'gpio', voltage: 3.3 },
      { id: 'D7', label: 'D7', side: 'right', index: 2, type: 'gpio', voltage: 3.3 },
      { id: 'D4', label: 'D4/LED', side: 'right', index: 3, type: 'gpio', voltage: 3.3 },
    ],
    defaultCode: `// ESP8266 NodeMCU Smart Relay
#include <ESP8266WiFi.h>
void setup() {
  Serial.begin(115200);
  pinMode(D4, OUTPUT);
}
void loop() {
  digitalWrite(D4, LOW);
  delay(500);
  digitalWrite(D4, HIGH);
  delay(500);
}`,
  },
  {
    id: 'stm32-bluepill',
    name: 'STM32F103C8T6 (ARM Blue Pill)',
    shortName: 'STM32 Blue Pill',
    family: 'STM32 & ARM',
    architecture: '32-bit ARM Cortex-M3',
    clockMHz: 72,
    flashMemory: '64 KB',
    sram: '20 KB',
    operatingVoltage: 3.3,
    gpioLogicMaxVoltage: 3.3,
    connectivity: ['CAN 2.0B', '2x I2C', '2x SPI', '3x USART', 'USB 2.0'],
    interfaces: ['37 GPIO', '10x 12-bit ADC', 'Hardware Motor Timers', 'DMA'],
    language: 'STM32Cube C / Arduino STM32',
    priceUsd: 5.5,
    stock: 0,
    sku: 'MCU-STM32-F103',
    summary: 'Industrial Cortex-M3 MCU with hardware CAN bus, 7-channel DMA, and complementary PWM timers for ESCs and PID loops.',
    pins: [
      { id: '5V', label: '5V', side: 'left', index: 0, type: 'power-5v', voltage: 5 },
      { id: '3V3', label: '3V3', side: 'left', index: 1, type: 'power-3v3', voltage: 3.3 },
      { id: 'GND', label: 'GND', side: 'left', index: 2, type: 'gnd', voltage: 0 },
      { id: 'PA0', label: 'PA0/ADC0', side: 'left', index: 3, type: 'analog', voltage: 3.3 },
      { id: 'PB7', label: 'PB7/SDA1', side: 'left', index: 4, type: 'i2c-sda', voltage: 3.3 },
      { id: 'PB6', label: 'PB6/SCL1', side: 'left', index: 5, type: 'i2c-scl', voltage: 3.3 },
      { id: 'PA8', label: 'PA8/TIM1', side: 'right', index: 0, type: 'pwm', voltage: 3.3 },
      { id: 'PA9', label: 'PA9/TX1', side: 'right', index: 1, type: 'uart', voltage: 3.3 },
      { id: 'PA10', label: 'PA10/RX1', side: 'right', index: 2, type: 'uart', voltage: 3.3 },
      { id: 'PC13', label: 'PC13/LED', side: 'right', index: 3, type: 'gpio', voltage: 3.3 },
    ],
    defaultCode: `// STM32F103C8T6 — Hardware Timer & HAL Loop
#include <Arduino.h>
void setup() {
  pinMode(PC13, OUTPUT);
  Serial.begin(115200);
}
void loop() {
  digitalWrite(PC13, !digitalRead(PC13));
  delay(250);
}`,
  },
  {
    id: 'teensy-4-1',
    name: 'Teensy 4.1 (ARM Cortex-M7 @ 600MHz)',
    shortName: 'Teensy 4.1',
    family: 'STM32 & ARM',
    architecture: '32-bit ARM Cortex-M7 FPU',
    clockMHz: 600,
    flashMemory: '8 MB',
    sram: '1024 KB',
    operatingVoltage: 3.3,
    gpioLogicMaxVoltage: 3.3,
    connectivity: ['10/100 Ethernet', '3x CAN FD', '8x UART', '3x I2C'],
    interfaces: ['55 Digital I/O', '18 Analog', '35 PWM', 'microSD Slot'],
    language: 'Teensyduino C++ / PlatformIO',
    priceUsd: 31.5,
    stock: 48,
    sku: 'MCU-TEENSY-41',
    summary: 'Ultra-fast 600MHz Cortex-M7 with dual-issue FPU for high-frequency flight controllers, DSP audio, and robotics kinematics.',
    pins: [
      { id: 'VIN', label: 'VIN 5V', side: 'left', index: 0, type: 'power-5v', voltage: 5 },
      { id: '3V3', label: '3V3', side: 'left', index: 1, type: 'power-3v3', voltage: 3.3 },
      { id: 'GND', label: 'GND', side: 'left', index: 2, type: 'gnd', voltage: 0 },
      { id: 'A0', label: '14/A0', side: 'left', index: 3, type: 'analog', voltage: 3.3 },
      { id: 'SDA0', label: '18/SDA0', side: 'left', index: 4, type: 'i2c-sda', voltage: 3.3 },
      { id: 'SCL0', label: '19/SCL0', side: 'left', index: 5, type: 'i2c-scl', voltage: 3.3 },
      { id: 'PWM2', label: '2/PWM', side: 'right', index: 0, type: 'pwm', voltage: 3.3 },
      { id: 'PWM5', label: '5/PWM', side: 'right', index: 1, type: 'pwm', voltage: 3.3 },
      { id: 'D10', label: '10/CS', side: 'right', index: 2, type: 'spi', voltage: 3.3 },
      { id: 'D13', label: '13/LED', side: 'right', index: 3, type: 'gpio', voltage: 3.3 },
    ],
    defaultCode: `// Teensy 4.1 — 1kHz High-Speed Control Loop
void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(115200);
}
void loop() {
  digitalToggle(13);
  delayMicroseconds(1000);
}`,
  },
  {
    id: 'nrf52840-dk',
    name: 'Nordic nRF52840 DK (BLE 5.3 / Thread)',
    shortName: 'nRF52840 DK',
    family: 'STM32 & ARM',
    architecture: 'ARM Cortex-M4F',
    clockMHz: 64,
    flashMemory: '1 MB',
    sram: '256 KB',
    operatingVoltage: 3.3,
    gpioLogicMaxVoltage: 3.3,
    connectivity: ['BLE 5.3', 'Thread / Zigbee', 'NFC-A', 'USB'],
    interfaces: ['48 GPIO', '8x 12-bit ADC', 'Hardware CryptoCell-310'],
    language: 'Zephyr RTOS / nRF Connect C',
    priceUsd: 49.0,
    stock: 38,
    sku: 'MCU-NRF52840',
    summary: 'Ultra-low-power wireless SoC engineered for coin-cell medical wearables, Matter smart home nodes, and BLE mesh networks.',
    pins: [
      { id: '5V', label: '5V', side: 'left', index: 0, type: 'power-5v', voltage: 5 },
      { id: 'VDD', label: 'VDD 3V3', side: 'left', index: 1, type: 'power-3v3', voltage: 3.3 },
      { id: 'GND', label: 'GND', side: 'left', index: 2, type: 'gnd', voltage: 0 },
      { id: 'P0_02', label: 'P0.02/AIN0', side: 'left', index: 3, type: 'analog', voltage: 3.3 },
      { id: 'P0_26', label: 'P0.26/SDA', side: 'left', index: 4, type: 'i2c-sda', voltage: 3.3 },
      { id: 'P0_27', label: 'P0.27/SCL', side: 'left', index: 5, type: 'i2c-scl', voltage: 3.3 },
      { id: 'P0_13', label: 'P0.13/LED1', side: 'right', index: 0, type: 'gpio', voltage: 3.3 },
      { id: 'P0_14', label: 'P0.14/PWM', side: 'right', index: 1, type: 'pwm', voltage: 3.3 },
    ],
    defaultCode: `// Nordic nRF52840 — Zephyr RTOS BLE Beacon
#include <zephyr/kernel.h>
#include <zephyr/drivers/gpio.h>

void main(void) {
    printk("nRF52840 BLE 5.3 Beacon Initialized\\n");
}`,
  },
];
