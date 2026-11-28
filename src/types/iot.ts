export type AppTab = 'home' | 'workbench' | 'marketplace' | 'diy' | 'academy' | 'cloud' | 'help';

export type LanguageCode = 'en' | 'vi';

export type GraphicsQualityMode = 'high' | 'lightweight' | '2d';

export type McuFamily = 'Arduino' | 'Espressif' | 'Raspberry Pi' | 'STM32 & ARM';

export interface McuPin {
  id: string;
  label: string;
  side: 'left' | 'right';
  index: number;
  type: 'power-5v' | 'power-3v3' | 'gnd' | 'gpio' | 'analog' | 'pwm' | 'i2c-sda' | 'i2c-scl' | 'spi' | 'uart';
  voltage: number; // 5 or 3.3 or 0
}

export interface MicrocontrollerSpec {
  id: string;
  name: string;
  shortName: string;
  family: McuFamily;
  architecture: string;
  clockMHz: number;
  flashMemory: string;
  sram: string;
  operatingVoltage: 3.3 | 5;
  gpioLogicMaxVoltage: 3.3 | 5;
  connectivity: string[];
  interfaces: string[];
  language: string;
  priceUsd: number;
  stock: number;
  sku: string;
  summary: string;
  pins: McuPin[];
  defaultCode: string;
}

export type ComponentCategory = 'Sensors' | 'Actuators & Displays' | 'Communication' | 'Power & Passives';

export type SimBehavior =
  | 'led'
  | 'resistor'
  | 'button'
  | 'potentiometer'
  | 'temp-humidity'
  | 'ultrasonic'
  | 'servo'
  | 'relay'
  | 'oled'
  | 'buzzer'
  | 'motor-driver'
  | 'stepper'
  | 'pir'
  | 'ldr'
  | 'gas'
  | 'imu'
  | 'comms'
  | 'power';

export interface ComponentPin {
  id: string;
  label: string;
  type: 'vcc' | 'gnd' | 'signal' | 'i2c-sda' | 'i2c-scl' | 'spi' | 'uart';
}

export interface HardwareComponent {
  id: string;
  name: string;
  partNumber: string;
  category: ComponentCategory;
  operatingVoltage: '3.3V' | '5V' | '3.3V-5V' | '5V-12V' | 'Passive';
  minVoltage: number;
  maxVoltage: number;
  currentDrawMa: number;
  interfaceType: string;
  priceUsd: number;
  stock: number;
  sku: string;
  description: string;
  simBehavior: SimBehavior;
  pins: ComponentPin[];
}

export interface PlacedComponent {
  instanceId: string;
  componentId: string;
  x: number;
  y: number;
  label?: string;
}

export interface WireConnection {
  id: string;
  fromNode: string; // 'mcu' or placed instanceId
  fromPin: string;
  toNode: string;
  toPin: string;
  color: string;
}

export interface EnvironmentInputs {
  temperatureC: number;
  humidityPct: number;
  distanceCm: number;
  lightLux: number;
  potentiometerPct: number;
  gasPpm: number;
  motionDetected: boolean;
  buttonPressed: boolean;
}

export interface DiagnosticIssue {
  id: string;
  severity: 'error' | 'warning' | 'info';
  title: string;
  detail: string;
}

export interface ComponentSimOutput {
  instanceId: string;
  powered: boolean;
  active: boolean;
  valueLabel: string;
  servoAngleDeg?: number;
  ledBrightness?: number; // 0 to 1
  relayClosed?: boolean;
  buzzerHz?: number;
  oledLines?: string[];
  signalVoltage?: number;
}

export interface SimulationSnapshot {
  running: boolean;
  tick: number;
  totalCurrentMa: number;
  totalPowerMw: number;
  diagnostics: DiagnosticIssue[];
  outputs: Record<string, ComponentSimOutput>;
  waveformSamples: number[]; // 0..5V normalized points
  serialLines: string[];
}

export interface BomLineItem {
  id: string;
  name: string;
  sku: string;
  kind: 'mcu' | 'component';
  quantity: number;
  unitPriceUsd: number;
  totalPriceUsd: number;
  inStock: number;
}

export interface CartItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  unitPriceUsd: number;
  unitPriceVnd?: number;
  quantity: number;
}

export interface MarketplaceOrder {
  id: string;
  customerName: string;
  email: string;
  shippingAddress: string;
  shippingTier: 'Standard' | 'Express Lab';
  items: CartItem[];
  subtotalUsd: number;
  shippingUsd: number;
  totalUsd: number;
  createdAt: string;
  status: 'Confirmed' | 'Preparing Shipment';
}

export interface CloudProject {
  id: string;
  name: string;
  description: string;
  mcuId: string;
  placedComponents: PlacedComponent[];
  wires: WireConnection[];
  code: string;
  notes: string;
  version: string;
  updatedAt: string;
  createdAt: string;
}

export type DiyDifficulty = 'Easy' | 'Intermediate' | 'Hard' | 'Essential';

export interface DiyBlueprint {
  id: string;
  title: string;
  difficulty: DiyDifficulty;
  category: string;
  estimatedHours: number;
  summary: string;
  youtubeVideoId: string;
  youtubeTitle: string;
  mcuId: string;
  componentIds: { id: string; qty: number }[];
  steps: { title: string; detail: string }[];
  wiringNotes: string[];
  presetComponents: PlacedComponent[];
  presetWires: WireConnection[];
  starterCode: string;
}

export type AcademyDiscipline =
  | 'Electronics'
  | 'Embedded Systems'
  | 'Control Systems'
  | 'Robotics'
  | 'Automation'
  | 'Mechanics';

export type AcademyLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Professional';

export type CurriculumStageId =
  | '01-led'
  | '02-sensors'
  | '03-motors'
  | '04-comm'
  | '05-interrupts'
  | '06-rtos'
  | '07-iot'
  | '08-mechatronics';

export interface SimulatorLabChallenge {
  id: string;
  stageId: CurriculumStageId;
  stageOrder: number;
  title: string;
  titleVi: string;
  summary: string;
  summaryVi: string;
  mcuId: string;
  presetComponents: PlacedComponent[];
  presetWires: WireConnection[];
  starterCode: string;
  requiredComponentIds: string[];
  minWiredComponents: number;
  requireNoErrors: boolean;
  requireActiveSimulation: boolean;
  requiredCodePatterns?: string[];
  passCriteria: string[];
  passCriteriaVi: string[];
  badgeId: string;
}

export interface LabEvaluationResult {
  passed: boolean;
  checks: {
    id: string;
    label: string;
    labelVi: string;
    passed: boolean;
  }[];
  scorePct: number;
}

export interface AcademyBadge {
  id: string;
  title: string;
  titleVi: string;
  description: string;
  descriptionVi: string;
  stageOrder: number;
}

export interface AcademyChapterQuizItem {
  id: string;
  question: string;
  questionVi: string;
  options: string[];
  optionsVi: string[];
  correctIndex: number;
}

export interface AcademyLesson {
  id: string;
  title: string;
  titleVi?: string;
  durationMinutes: number;
  summary: string;
  summaryVi?: string;
  concepts: string[];
  conceptsVi?: string[];
  formula?: string;
  formulaLabel?: string;
  exampleCode?: string;
  practicalTip: string;
  practicalTipVi?: string;
  quizQuestion: string;
  quizQuestionVi?: string;
  quizOptions: string[];
  quizOptionsVi?: string[];
  quizCorrectIndex: number;
  stageId?: CurriculumStageId;
  labChallengeId?: string;
}

export interface AcademyCourse {
  id: string;
  title: string;
  titleVi?: string;
  discipline: AcademyDiscipline;
  level: AcademyLevel;
  stageId?: CurriculumStageId;
  description: string;
  descriptionVi?: string;
  prerequisites: string;
  lessons: AcademyLesson[];
  chapterQuiz?: AcademyChapterQuizItem[];
}

export interface AcademyVideoLecture {
  id: string;
  title: string;
  instructor: string;
  duration: string;
  youtubeId: string;
  topicSummary: string;
}

export interface AcademyCourseLink {
  title: string;
  provider: string;
  url: string;
  description: string;
}

export interface AcademyHomeworkItem {
  id: string;
  title: string;
  type: 'numeric' | 'choice';
  prompt: string;
  hint: string;
  expectedNumeric?: number;
  tolerance?: number;
  unit?: string;
  choices?: string[];
  correctChoiceIndex?: number;
  workedSolution: string;
  labTask: string;
}

export interface AcademyMajorProfile {
  discipline: AcademyDiscipline;
  code: string;
  tagline: string;
  taglineVi?: string;
  themeLabel: string;
  accentBgClass: string;
  accentTextClass: string;
  accentBorderClass: string;
  heroBadge: string;
  videos: AcademyVideoLecture[];
  courseLinks: AcademyCourseLink[];
  homework: AcademyHomeworkItem[];
}

export interface ShopPriceQuote {
  shopId: string;
  shopName: string;
  city: 'TP.HCM' | 'Hà Nội' | 'Đà Nẵng';
  priceVnd: number;
  inStock: number;
  storeUrl: string;
}

export interface PartSubstituteSuggestion {
  primaryId: string;
  substituteId: string;
  substituteName: string;
  substituteSku: string;
  reason: string;
  reasonVi: string;
  wiringDiff: string;
  wiringDiffVi: string;
}

export interface CounterfeitAdvisory {
  id: string;
  partKeywords: string[];
  title: string;
  titleVi: string;
  severity: 'warning' | 'caution';
  summary: string;
  summaryVi: string;
  authenticMarkers: string[];
  authenticMarkersVi: string[];
  cloneMarkers: string[];
  cloneMarkersVi: string[];
}

export interface BomShopComparisonRow {
  shopId: string;
  shopName: string;
  city: 'TP.HCM' | 'Hà Nội' | 'Đà Nẵng';
  storeUrl: string;
  totalVnd: number;
  availableCount: number;
  missingItemIds: string[];
  itemBreakdown: {
    partId: string;
    name: string;
    qty: number;
    unitVnd: number;
    lineVnd: number;
    inStock: number;
    substituteSuggested?: PartSubstituteSuggestion;
  }[];
}

export interface BugReportPayload {
  title: string;
  category: 'Simulator' | 'Marketplace' | 'Academy' | '3D Performance' | 'Other';
  severity: 'Low' | 'Medium' | 'High';
  description: string;
  pageHash?: string;
  contactEmail?: string;
}

export interface BugReportRecord extends BugReportPayload {
  id: string;
  createdAt: string;
  status: 'Open' | 'Triaged';
}
