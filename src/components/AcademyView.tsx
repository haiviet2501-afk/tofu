import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Cog,
  ExternalLink,
  FlaskConical,
  GraduationCap,
  HelpCircle,
  Languages,
  PlaySquare,
} from 'lucide-react';
import { ACADEMY_COURSES, ACADEMY_MAJOR_PROFILES } from '../data/academyCourses';
import { ACADEMY_BADGES, CURRICULUM_STAGES } from '../engine/labGrader';
import { getUiText } from '../i18n/translations';
import {
  AcademyDiscipline,
  AcademyHomeworkItem,
  AcademyLevel,
  LanguageCode,
} from '../types/iot';
import {
  calculateAcademyProgress,
  calculateGearOutputTorque,
  calculateOhmLedResistor,
  gradeHomeworkAnswer,
} from '../utils/projectHelpers';
import { AcademyMajorDecor } from './AcademyMajorDecor';
import { CodeBlock } from './CodeBlock';

interface AcademyViewProps {
  language?: LanguageCode;
  onChangeLanguage?: (lang: LanguageCode) => void;
  completedLessonIds: string[];
  onToggleLessonComplete: (lessonId: string) => void;
  completedHomeworkIds: string[];
  onToggleHomeworkComplete: (homeworkId: string, forceState?: boolean) => void;
  completedLabIds?: string[];
  earnedBadgeIds?: string[];
  onLaunchLabInSimulator?: (labId: string) => void;
}

type MajorWorkspaceSection = 'lectures' | 'videos' | 'courses' | 'homework';

const LEVELS: ('All' | AcademyLevel)[] = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
  'Professional',
];

export function AcademyView({
  language = 'en',
  onChangeLanguage,
  completedLessonIds,
  onToggleLessonComplete,
  completedHomeworkIds,
  onToggleHomeworkComplete,
  completedLabIds = [],
  earnedBadgeIds = [],
  onLaunchLabInSimulator,
}: AcademyViewProps) {
  const t = getUiText(language);
  const [selectedMajor, setSelectedMajor] = useState<AcademyDiscipline | null>(null);
  const [majorSection, setMajorSection] = useState<MajorWorkspaceSection>('lectures');
  const [level, setLevel] = useState<'All' | AcademyLevel>('All');

  const [selectedCourseId, setSelectedCourseId] = useState(ACADEMY_COURSES[0].id);
  const [selectedLessonId, setSelectedLessonId] = useState(ACADEMY_COURSES[0].lessons[0].id);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [chapterQuizChoices, setChapterQuizChoices] = useState<Record<string, number | null>>({});

  // Homework interactive answers & check feedback state
  const [hwInputs, setHwInputs] = useState<Record<string, string>>({});
  const [hwChoices, setHwChoices] = useState<Record<string, number | null>>({});
  const [hwResults, setHwResults] = useState<
    Record<string, { checked: boolean; correct: boolean; feedback: string }>
  >({});
  const [hwShowHint, setHwShowHint] = useState<Record<string, boolean>>({});
  const [hwShowSolution, setHwShowSolution] = useState<Record<string, boolean>>({});

  // Engineering sandbox calculator state
  const [supplyV, setSupplyV] = useState(5.0);
  const [forwardV, setForwardV] = useState(2.1);
  const [targetMa, setTargetMa] = useState(15);

  const [motorTorque, setMotorTorque] = useState(0.5);
  const [driverTeeth, setDriverTeeth] = useState(12);
  const [drivenTeeth, setDrivenTeeth] = useState(48);

  const [pidKp, setPidKp] = useState(1.8);
  const [pidKd, setPidKd] = useState(0.45);

  const overallProgress = useMemo(
    () => calculateAcademyProgress(ACADEMY_COURSES, completedLessonIds),
    [completedLessonIds]
  );

  const totalHomeworkCount = useMemo(
    () => ACADEMY_MAJOR_PROFILES.reduce((sum, p) => sum + p.homework.length, 0),
    []
  );

  const activeMajorProfile = useMemo(
    () =>
      selectedMajor
        ? ACADEMY_MAJOR_PROFILES.find((p) => p.discipline === selectedMajor) ?? ACADEMY_MAJOR_PROFILES[0]
        : null,
    [selectedMajor]
  );

  const majorCourses = useMemo(() => {
    if (!selectedMajor) return [];
    return ACADEMY_COURSES.filter(
      (c) => c.discipline === selectedMajor && (level === 'All' || c.level === level)
    );
  }, [selectedMajor, level]);

  const allMajorCoursesForDiscipline = useMemo(() => {
    if (!selectedMajor) return [];
    return ACADEMY_COURSES.filter((c) => c.discipline === selectedMajor);
  }, [selectedMajor]);

  const activeCourse = useMemo(
    () =>
      majorCourses.find((c) => c.id === selectedCourseId) ??
      majorCourses[0] ??
      allMajorCoursesForDiscipline[0] ??
      ACADEMY_COURSES[0],
    [majorCourses, allMajorCoursesForDiscipline, selectedCourseId]
  );

  const activeLesson = useMemo(
    () =>
      activeCourse.lessons.find((l) => l.id === selectedLessonId) ??
      activeCourse.lessons[0],
    [activeCourse, selectedLessonId]
  );

  const ledCalc = useMemo(
    () => calculateOhmLedResistor(supplyV, forwardV, targetMa),
    [supplyV, forwardV, targetMa]
  );

  const gearCalc = useMemo(
    () => calculateGearOutputTorque(motorTorque, driverTeeth, drivenTeeth, 85),
    [motorTorque, driverTeeth, drivenTeeth]
  );

  const pidCurvePoints = useMemo(() => {
    const pts: string[] = [];
    let y = 0;
    let v = 0;
    const target = 1.0;
    const dt = 0.08;
    for (let i = 0; i <= 30; i++) {
      const x = (i / 30) * 320;
      const py = 80 - Math.max(0, Math.min(1.4, y)) * 52;
      pts.push(`${x.toFixed(1)},${py.toFixed(1)}`);
      const err = target - y;
      const accel = pidKp * err - pidKd * v;
      v += accel * dt;
      y += v * dt;
    }
    return pts.join(' ');
  }, [pidKp, pidKd]);

  const openMajor = (discipline: AcademyDiscipline, section: MajorWorkspaceSection = 'lectures') => {
    setSelectedMajor(discipline);
    setMajorSection(section);
    setLevel('All');
    const firstCourse = ACADEMY_COURSES.find((c) => c.discipline === discipline);
    if (firstCourse) {
      setSelectedCourseId(firstCourse.id);
      setSelectedLessonId(firstCourse.lessons[0].id);
      setQuizChoice(null);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleCheckHomework = (hw: AcademyHomeworkItem) => {
    const res =
      hw.type === 'numeric'
        ? gradeHomeworkAnswer({
            type: 'numeric',
            rawInput: hwInputs[hw.id] ?? '',
            expected: hw.expectedNumeric ?? 0,
            tolerance: hw.tolerance ?? 0.1,
          })
        : gradeHomeworkAnswer({
            type: 'choice',
            selectedIndex: hwChoices[hw.id] ?? null,
            correctIndex: hw.correctChoiceIndex ?? 0,
          });

    setHwResults((prev) => ({ ...prev, [hw.id]: res }));
    if (res.checked && res.correct) {
      onToggleHomeworkComplete(hw.id, true);
    }
  };

  // LANDING: 6 Big Clickable Major Chunks
  if (!selectedMajor || !activeMajorProfile) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-8 animate-cf-enter">
        {/* Academy Overview Hero */}
        <section className="rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] overflow-hidden shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-cyan-700 dark:text-cyan-400 font-semibold">
                    ENGINEERING_ACADEMY
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>8-Stage Path · 6 Majors</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums text-slate-900 dark:text-white font-medium">
                    {overallProgress.completedCount}/{overallProgress.totalLessons}{' '}
                    {language === 'vi' ? 'bài học' : 'lessons'} · {completedLabIds.length}/8{' '}
                    {language === 'vi' ? 'bài lab' : 'labs'} · {earnedBadgeIds.length}/{ACADEMY_BADGES.length}{' '}
                    {language === 'vi' ? 'huy hiệu' : 'badges'}
                  </span>
                </div>

                {onChangeLanguage && (
                  <button
                    type="button"
                    data-testid="academy-lang-toggle"
                    onClick={() => onChangeLanguage(language === 'en' ? 'vi' : 'en')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono font-semibold text-cyan-800 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800 rounded-md hover:bg-cyan-100"
                  >
                    <Languages className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{language === 'en' ? 'EN → Tiếng Việt' : 'VI → English'}</span>
                  </button>
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
                {t.academyHeroTitle}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                {t.academyHeroSubtitle}
              </p>
              <div className="w-full max-w-md bg-slate-200 dark:bg-[#081020] h-2 rounded-full overflow-hidden">
                <div
                  className="bg-cyan-600 dark:bg-cyan-400 h-full transition-all"
                  style={{ width: `${overallProgress.percent}%` }}
                />
              </div>
            </div>

            <div className="lg:col-span-5 min-h-[220px] bg-slate-100 dark:bg-[#081020] border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800">
              <img
                src="/src/assets/images/academy_robotics_lab_1795428176004.jpg"
                alt="Embedded systems and robotics engineering laboratory with oscilloscope and robotic arm"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* 8-Stage Leveled Path (LED -> Sensors -> Motors -> Comm -> Interrupts -> RTOS -> IoT -> Mechatronics) */}
        <section
          id="leveled-path"
          data-testid="academy-leveled-path"
          className="rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 space-y-5 shadow-xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
                STEP_BY_STEP_CURRICULUM · SIMULATOR AUTO-GRADED
              </div>
              <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
                {t.leveledPathTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                {t.leveledPathSubtitle}
              </p>
            </div>
            <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
              {completedLabIds.length}/{CURRICULUM_STAGES.length} {language === 'vi' ? 'Lab Đạt' : 'Labs Verified'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {CURRICULUM_STAGES.map((stage) => {
              const labDone = completedLabIds.includes(stage.labId);
              return (
                <div
                  key={stage.id}
                  className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                    labDone
                      ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020]'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="font-bold text-cyan-700 dark:text-cyan-400">
                        {language === 'vi' ? stage.shortLabelVi : stage.shortLabel}
                      </span>
                      {labDone && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                      )}
                    </div>
                    <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
                      {language === 'vi' ? stage.titleVi : stage.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {language === 'vi' ? stage.summaryVi : stage.summary}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    {onLaunchLabInSimulator && (
                      <button
                        type="button"
                        onClick={() => onLaunchLabInSimulator(stage.labId)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[11px] font-medium text-white bg-[#0B162C] dark:bg-cyan-600 hover:bg-slate-800 dark:hover:bg-cyan-500 rounded-lg transition-colors"
                      >
                        <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.launchSimLab}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const course = ACADEMY_COURSES.find((c) => c.id === stage.courseId);
                        if (course) {
                          setSelectedMajor(course.discipline);
                          setMajorSection('lectures');
                          setSelectedCourseId(course.id);
                          setSelectedLessonId(course.lessons[0].id);
                        }
                      }}
                      className="px-2.5 py-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#111F36] border border-slate-300 dark:border-slate-700 rounded-lg hover:border-cyan-500"
                    >
                      {language === 'vi' ? 'Bài giảng' : 'Lesson'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Dedicated Mechatronics Specialization + Earned Badges */}
        <section
          id="mechatronics-track"
          data-testid="mechatronics-track-section"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          <div className="lg:col-span-7 rounded-xl border border-amber-300 dark:border-amber-800/80 bg-white dark:bg-[#0D1829] p-6 flex flex-col justify-between gap-4 shadow-xs">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-amber-700 dark:text-amber-400">
                <Cog className="w-4 h-4" aria-hidden="true" />
                <span>MECHATRONICS_SPECIALIZATION · ENCODERS · TB6612FNG · PID</span>
              </div>
              <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
                {t.mechatronicsTrackTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {language === 'vi'
                  ? 'Khác biệt so với các nền tảng chỉ có IoT: học chuyên sâu đọc xung Encoder pha A/B 600 PPR bằng ngắt cứng, tính tốc độ và khép vòng điều khiển vị trí PID với mạch cầu H MOSFET TB6612FNG cho robot tự hành.'
                  : 'Going beyond IoT telemetry: master 600 PPR quadrature encoder x4 ISR decoding, anti-windup PID motor velocity & position loops, TB6612FNG H-bridge actuation, and differential-drive robotics.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {onLaunchLabInSimulator && (
                <button
                  type="button"
                  onClick={() => onLaunchLabInSimulator('lab-08-mechatronics-pid')}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-500 rounded-lg transition-colors"
                >
                  <FlaskConical className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {language === 'vi'
                      ? 'Mở Bài Lab PID + Encoder Trong Mô Phỏng'
                      : 'Launch PID & Encoder Lab in Simulator'}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedMajor('Mechanics');
                  setMajorSection('lectures');
                  setSelectedCourseId('course-mechatronics-pid');
                  const mechCourse = ACADEMY_COURSES.find((c) => c.id === 'course-mechatronics-pid');
                  if (mechCourse) setSelectedLessonId(mechCourse.lessons[0].id);
                }}
                className="px-4 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-[#132238] border border-slate-300 dark:border-slate-700 rounded-lg hover:border-amber-500"
              >
                {language === 'vi' ? 'Đọc Giáo Trình Cơ Điện Tử' : 'Open Mechatronics Lectures'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
                <Award className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                <span>{t.earnedBadgesTitle}</span>
              </h2>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {earnedBadgeIds.length}/{ACADEMY_BADGES.length}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {ACADEMY_BADGES.map((b) => {
                const unlocked = earnedBadgeIds.includes(b.id);
                return (
                  <div
                    key={b.id}
                    className={`rounded-lg border px-3 py-2 space-y-0.5 ${
                      unlocked
                        ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <div className="font-semibold flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{language === 'vi' ? b.titleVi : b.title}</span>
                    </div>
                    <div className="text-[11px] opacity-85 line-clamp-2">
                      {language === 'vi' ? b.descriptionVi : b.description}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6 Big Clickable Major Chunks */}
        <section aria-labelledby="academy-majors-heading" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2
                id="academy-majors-heading"
                className="text-lg font-display font-bold text-slate-900 dark:text-white"
              >
                Core Engineering Majors (Click a Major to Enter Studio)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Each major opens with tailored schematics, gears, or control-loop visuals, videos, university links, and graded homework.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              6 MAJORS · FULL CURRICULUM
            </span>
          </div>

          <div
            data-testid="academy-major-chunks"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {ACADEMY_MAJOR_PROFILES.map((major) => {
              const coursesForMajor = ACADEMY_COURSES.filter(
                (c) => c.discipline === major.discipline
              );
              const lessonIds = coursesForMajor.flatMap((c) => c.lessons.map((l) => l.id));
              const doneLessons = lessonIds.filter((id) => completedLessonIds.includes(id)).length;
              const doneHw = major.homework.filter((h) =>
                completedHomeworkIds.includes(h.id)
              ).length;
              const totalItems = lessonIds.length + major.homework.length;
              const doneItems = doneLessons + doneHw;
              const pct = totalItems === 0 ? 0 : Math.round((doneItems / totalItems) * 100);

              return (
                <button
                  key={major.discipline}
                  type="button"
                  onClick={() => openMajor(major.discipline)}
                  className={`group text-left rounded-2xl border bg-white dark:bg-[#0D1829] overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${major.accentBorderClass}`}
                >
                  <div>
                    {/* Domain-Themed Visual Header */}
                    <div
                      className={`h-32 px-4 pt-3 pb-2 relative border-b border-slate-200/80 dark:border-slate-800 ${major.accentBgClass} ${major.accentTextClass}`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono font-semibold relative z-10">
                        <span>{major.code}</span>
                        <span className="opacity-80">{major.themeLabel}</span>
                      </div>
                      <div className="h-22 mt-1">
                        <AcademyMajorDecor discipline={major.discipline} variant="card" />
                      </div>
                    </div>

                    {/* Major Title & Metrics */}
                    <div className="p-5 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className={`text-[11px] font-mono font-semibold ${major.accentTextClass}`}>
                            {major.heroBadge}
                          </div>
                          <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white mt-0.5 group-hover:text-cyan-700 dark:group-hover:text-cyan-300 transition-colors">
                            {major.discipline}
                          </h3>
                        </div>
                        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {pct}%
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {major.tagline}
                      </p>

                      <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] font-mono text-slate-600 dark:text-slate-300">
                        <div className="rounded-lg bg-slate-100 dark:bg-[#081020] px-2.5 py-1.5 border border-slate-200 dark:border-slate-800">
                          {lessonIds.length} Lectures ({doneLessons} done)
                        </div>
                        <div className="rounded-lg bg-slate-100 dark:bg-[#081020] px-2.5 py-1.5 border border-slate-200 dark:border-slate-800">
                          {major.videos.length} Video Classes
                        </div>
                        <div className="rounded-lg bg-slate-100 dark:bg-[#081020] px-2.5 py-1.5 border border-slate-200 dark:border-slate-800">
                          {major.courseLinks.length} Free Uni Courses
                        </div>
                        <div className="rounded-lg bg-slate-100 dark:bg-[#081020] px-2.5 py-1.5 border border-slate-200 dark:border-slate-800">
                          {major.homework.length} Homework ({doneHw} done)
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer CTA & Progress Bar */}
                  <div className="px-5 pb-5 space-y-2.5">
                    <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-[#081020] overflow-hidden">
                      <div
                        className="h-full bg-cyan-600 dark:bg-cyan-400 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-white group-hover:text-cyan-700 dark:group-hover:text-cyan-300">
                      <span>Open {major.discipline} Workspace</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // INSIDE A SELECTED MAJOR'S DEDICATED THEMED STUDIO
  const isCompleted = completedLessonIds.includes(activeLesson.id);
  const majorLessonIds = allMajorCoursesForDiscipline.flatMap((c) => c.lessons.map((l) => l.id));
  const majorLessonsDone = majorLessonIds.filter((id) => completedLessonIds.includes(id)).length;
  const majorHwDone = activeMajorProfile.homework.filter((h) =>
    completedHomeworkIds.includes(h.id)
  ).length;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-6 animate-cf-enter">
      {/* Top Bar: Back to 6 Majors + Fast Major Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            setSelectedMajor(null);
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          className="inline-flex items-center gap-2 self-start px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1829] text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-cyan-500 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>All 6 Engineering Majors</span>
        </button>

        <nav
          aria-label="Switch Engineering Major"
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          {ACADEMY_MAJOR_PROFILES.map((m) => (
            <button
              key={m.discipline}
              type="button"
              onClick={() => openMajor(m.discipline, majorSection)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                m.discipline === selectedMajor
                  ? `${m.accentBgClass} ${m.accentTextClass} ${m.accentBorderClass} font-semibold`
                  : 'bg-white dark:bg-[#0D1829] border-slate-300 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {m.discipline}
            </button>
          ))}
        </nav>
      </div>

      {/* Bespoke Major Theme Hero Banner */}
      <section
        data-testid={`major-banner-${selectedMajor}`}
        className={`rounded-2xl border overflow-hidden shadow-xs bg-white dark:bg-[#0D1829] ${activeMajorProfile.accentBorderClass}`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-7 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className={`font-semibold ${activeMajorProfile.accentTextClass}`}>
                {activeMajorProfile.code}
              </span>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-600 dark:text-slate-300">
                {activeMajorProfile.themeLabel}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white">
              {activeMajorProfile.discipline} Engineering Studio
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {activeMajorProfile.tagline}
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs font-mono text-slate-700 dark:text-slate-200">
              <span>
                Lectures: {majorLessonsDone}/{majorLessonIds.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>Videos: {activeMajorProfile.videos.length}</span>
              <span aria-hidden="true">·</span>
              <span>Free Courses: {activeMajorProfile.courseLinks.length}</span>
              <span aria-hidden="true">·</span>
              <span>
                Homework: {majorHwDone}/{activeMajorProfile.homework.length}
              </span>
            </div>
          </div>

          <div
            className={`lg:col-span-5 min-h-[160px] p-4 flex items-center justify-center border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 ${activeMajorProfile.accentBgClass} ${activeMajorProfile.accentTextClass}`}
          >
            <AcademyMajorDecor discipline={selectedMajor} variant="banner" />
          </div>
        </div>
      </section>

      {/* Major Workspace Navigation Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Major workspace sections"
          className="inline-flex flex-wrap gap-1.5 p-1 bg-slate-200/75 dark:bg-[#0D1829] border border-slate-300/70 dark:border-slate-800 rounded-xl"
        >
          {(
            [
              { id: 'lectures', label: `Lectures & Labs (${majorLessonIds.length})`, icon: BookOpen },
              {
                id: 'videos',
                label: `Video Lectures (${activeMajorProfile.videos.length})`,
                icon: PlaySquare,
              },
              {
                id: 'courses',
                label: `Free University Courses (${activeMajorProfile.courseLinks.length})`,
                icon: GraduationCap,
              },
              {
                id: 'homework',
                label: `Homework Sets (${activeMajorProfile.homework.length})`,
                icon: ClipboardCheck,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = majorSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMajorSection(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-cyan-600 text-slate-900 dark:text-white shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {majorSection === 'lectures' && (
          <div className="flex items-center gap-2">
            <label
              htmlFor="major-level-filter"
              className="text-xs font-mono text-slate-600 dark:text-slate-400"
            >
              LEVEL:
            </label>
            <select
              id="major-level-filter"
              value={level}
              onChange={(e) => {
                const nextLevel = e.target.value as 'All' | AcademyLevel;
                setLevel(nextLevel);
                const firstMatch = allMajorCoursesForDiscipline.find(
                  (c) => nextLevel === 'All' || c.level === nextLevel
                );
                if (firstMatch) {
                  setSelectedCourseId(firstMatch.id);
                  setSelectedLessonId(firstMatch.lessons[0].id);
                  setQuizChoice(null);
                }
              }}
              className="px-3 py-1.5 text-xs bg-white dark:bg-[#0D1829] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg"
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* SECTION 1: LECTURES & INTERACTIVE CALCULATORS */}
      {majorSection === 'lectures' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-4 space-y-3">
            {majorCourses.length === 0 ? (
              <div className="rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-5 text-center space-y-2.5">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  No {level} courses in {selectedMajor} yet
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Switch back to All Levels or explore other difficulty tracks for this major.
                </p>
                <button
                  type="button"
                  onClick={() => setLevel('All')}
                  className="px-3 py-1.5 text-xs font-mono text-cyan-700 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800 rounded-md hover:bg-cyan-100"
                >
                  Show All Levels
                </button>
              </div>
            ) : (
              majorCourses.map((course) => {
                const isActiveCourse = course.id === activeCourse.id;
                return (
                  <div
                    key={course.id}
                    className={`rounded-xl border bg-white dark:bg-[#0D1829] overflow-hidden transition-colors ${
                      isActiveCourse
                        ? 'border-cyan-500 dark:border-cyan-500/70'
                        : 'border-slate-300 dark:border-slate-800 hover:border-cyan-400/50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCourseId(course.id);
                        setSelectedLessonId(course.lessons[0].id);
                        setQuizChoice(null);
                      }}
                      className="w-full text-left p-4 hover:bg-slate-50 dark:hover:bg-[#111F36] transition-colors"
                    >
                      <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-cyan-700 dark:text-cyan-400">
                          {course.discipline}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{course.level}</span>
                      </div>
                      <div className="mt-1 text-sm font-display font-semibold text-slate-900 dark:text-white">
                        {language === 'vi' && course.titleVi ? course.titleVi : course.title}
                      </div>
                    </button>

                    {isActiveCourse && (
                      <div className="border-t border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 bg-slate-50/70 dark:bg-[#081020]">
                        {course.lessons.map((lesson) => {
                          const done = completedLessonIds.includes(lesson.id);
                          const current = lesson.id === activeLesson.id;
                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => {
                                setSelectedLessonId(lesson.id);
                                setQuizChoice(null);
                              }}
                              className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-2 text-xs transition-colors ${
                                current
                                  ? 'bg-cyan-50 dark:bg-[#132642] text-cyan-950 dark:text-cyan-200 font-semibold'
                                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#111F36]'
                              }`}
                            >
                              <span className="truncate">
                                {language === 'vi' && lesson.titleVi ? lesson.titleVi : lesson.title}
                              </span>
                              <span className="flex items-center gap-1.5 shrink-0 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                {done && (
                                  <CheckCircle2
                                    className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400"
                                    aria-label="Completed"
                                  />
                                )}
                                <span>{lesson.durationMinutes}m</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </aside>

          <main className="lg:col-span-8 space-y-6">
            {majorCourses.length === 0 ? (
              <div className="rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 text-sm text-slate-600 dark:text-slate-300 space-y-2 shadow-xs">
                <p>
                  No lectures match the <span className="font-mono font-semibold text-slate-900 dark:text-white">{level}</span> level filter in{' '}
                  <span className="font-semibold text-slate-900 dark:text-white">{selectedMajor}</span>.
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Switch back to{' '}
                  <button
                    type="button"
                    onClick={() => setLevel('All')}
                    className="text-cyan-700 dark:text-cyan-400 underline font-medium"
                  >
                    All Levels
                  </button>{' '}
                  to view all available courses, or use the engineering calculators below.
                </p>
              </div>
            ) : (
            <article className="rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 space-y-5 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                    <BookOpen className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                    <span>{activeCourse.discipline}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeCourse.level}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{activeLesson.durationMinutes} min read</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-white">
                    {language === 'vi' && activeLesson.titleVi ? activeLesson.titleVi : activeLesson.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {language === 'vi' && activeLesson.summaryVi ? activeLesson.summaryVi : activeLesson.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {activeLesson.labChallengeId && onLaunchLabInSimulator && (
                    <button
                      type="button"
                      onClick={() => onLaunchLabInSimulator(activeLesson.labChallengeId!)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-500 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.launchSimLab}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onToggleLessonComplete(activeLesson.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                      isCompleted
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-[#0B162C] dark:bg-cyan-600 text-white hover:bg-slate-800 dark:hover:bg-cyan-500'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {isCompleted
                        ? language === 'vi'
                          ? 'Đã hoàn thành'
                          : 'Completed'
                        : language === 'vi'
                        ? 'Đánh dấu hoàn thành'
                        : 'Mark Lesson Complete'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-900 dark:text-cyan-400">
                  {language === 'vi' ? 'Nguyên Lý Kỹ Thuật Cốt Lõi' : 'Core Engineering Principles'}
                </h3>
                <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200 list-disc pl-5 leading-relaxed">
                  {(language === 'vi' && activeLesson.conceptsVi
                    ? activeLesson.conceptsVi
                    : activeLesson.concepts
                  ).map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </div>

              {activeLesson.formula && (
                <div className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] p-4 space-y-1">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-cyan-400">
                    {activeLesson.formulaLabel}
                  </div>
                  <div className="text-base font-mono font-semibold text-slate-900 dark:text-white">
                    {activeLesson.formula}
                  </div>
                </div>
              )}

              {activeLesson.exampleCode && (
                <CodeBlock
                  code={activeLesson.exampleCode}
                  language="cpp"
                  filename={`${activeLesson.id}_example.cpp`}
                  maxHeightClass="max-h-[300px]"
                />
              )}

              <div className="rounded-lg border border-cyan-200 dark:border-cyan-900/70 bg-cyan-50/70 dark:bg-cyan-950/40 p-4 text-xs text-cyan-950 dark:text-cyan-100 leading-relaxed">
                <span className="font-semibold">
                  {language === 'vi' ? 'Kinh Nghiệm Phòng Lab: ' : 'Lab Best Practice: '}
                </span>
                {language === 'vi' && activeLesson.practicalTipVi
                  ? activeLesson.practicalTipVi
                  : activeLesson.practicalTip}
              </div>

              {/* Interactive Knowledge Check */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-900 dark:text-cyan-400">
                  {language === 'vi' ? 'Kiểm Tra Nhanh Kiến Thức' : 'Concept Verification Quiz'}
                </h3>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                  {language === 'vi' && activeLesson.quizQuestionVi
                    ? activeLesson.quizQuestionVi
                    : activeLesson.quizQuestion}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(language === 'vi' && activeLesson.quizOptionsVi
                    ? activeLesson.quizOptionsVi
                    : activeLesson.quizOptions
                  ).map((opt, idx) => {
                    const chosen = quizChoice === idx;
                    const correct = idx === activeLesson.quizCorrectIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setQuizChoice(idx)}
                        className={`text-left px-3.5 py-2.5 text-xs rounded-lg border transition-colors ${
                          chosen
                            ? correct
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-medium'
                              : 'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-900 dark:text-rose-200 font-medium'
                            : 'bg-white dark:bg-[#081020] border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-[#132238] text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizChoice !== null && (
                  <p
                    className={`text-xs font-medium ${
                      quizChoice === activeLesson.quizCorrectIndex
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {quizChoice === activeLesson.quizCorrectIndex
                      ? language === 'vi'
                        ? 'Chính xác — nguyên lý kỹ thuật đã được xác thực.'
                        : 'Correct — engineering principle verified.'
                      : language === 'vi'
                      ? 'Chưa đúng — hãy xem lại công thức và nguyên lý phía trên.'
                      : 'Not quite — review the formula and core principles above and try again.'}
                  </p>
                )}
              </div>

              {/* End-of-Chapter Mastery Quiz */}
              {activeCourse.chapterQuiz && activeCourse.chapterQuiz.length > 0 && (
                <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-amber-700 dark:text-amber-400">
                      {t.chapterQuizTitle} ({activeCourse.chapterQuiz.length})
                    </h3>
                  </div>
                  <div className="space-y-4">
                    {activeCourse.chapterQuiz.map((q, qIdx) => {
                      const picked = chapterQuizChoices[q.id] ?? null;
                      return (
                        <div
                          key={q.id}
                          className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] p-4 space-y-2.5"
                        >
                          <div className="text-xs sm:text-sm font-medium text-slate-900 dark:text-white">
                            {qIdx + 1}. {language === 'vi' ? q.questionVi : q.question}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {(language === 'vi' ? q.optionsVi : q.options).map((opt, optIdx) => {
                              const selected = picked === optIdx;
                              const ok = optIdx === q.correctIndex;
                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  onClick={() =>
                                    setChapterQuizChoices((prev) => ({ ...prev, [q.id]: optIdx }))
                                  }
                                  className={`text-left px-3 py-2 text-xs rounded-lg border transition-colors ${
                                    selected
                                      ? ok
                                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold'
                                        : 'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-900 dark:text-rose-200 font-semibold'
                                      : 'bg-white dark:bg-[#0D1829] border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </article>
            )}

            {/* Interactive Engineering Sandbox Calculators */}
            <section className="rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 space-y-5 shadow-xs">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                  Interactive Engineering Calculators &amp; PID Sandbox
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* 1. LED Resistor Calculator */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] p-4 space-y-3 text-xs">
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                    Ohm’s Law LED Resistor
                  </h3>
                  <div className="space-y-2">
                    <div>
                      <div className="flex justify-between">
                        <label htmlFor="calc-vcc" className="text-slate-600 dark:text-slate-400">
                          Supply Rail (V)
                        </label>
                        <span className="font-mono tabular-nums">{supplyV.toFixed(1)}V</span>
                      </div>
                      <input
                        id="calc-vcc"
                        type="range"
                        min={3.3}
                        max={12}
                        step={0.1}
                        value={supplyV}
                        onChange={(e) => setSupplyV(Number(e.target.value))}
                        className="w-full accent-cyan-600"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between">
                        <label htmlFor="calc-vf" className="text-slate-600 dark:text-slate-400">
                          LED Forward (Vf)
                        </label>
                        <span className="font-mono tabular-nums">{forwardV.toFixed(1)}V</span>
                      </div>
                      <input
                        id="calc-vf"
                        type="range"
                        min={1.6}
                        max={3.4}
                        step={0.1}
                        value={forwardV}
                        onChange={(e) => setForwardV(Number(e.target.value))}
                        className="w-full accent-cyan-600"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between">
                        <label htmlFor="calc-ma" className="text-slate-600 dark:text-slate-400">
                          Target Current (mA)
                        </label>
                        <span className="font-mono tabular-nums">{targetMa} mA</span>
                      </div>
                      <input
                        id="calc-ma"
                        type="range"
                        min={2}
                        max={30}
                        value={targetMa}
                        onChange={(e) => setTargetMa(Number(e.target.value))}
                        className="w-full accent-cyan-600"
                      />
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700 font-mono text-slate-900 dark:text-slate-100">
                    {ledCalc.valid ? (
                      <>
                        <div>R = {ledCalc.resistanceOhm} Ω</div>
                        <div className="text-slate-500 dark:text-slate-400">
                          Power = {ledCalc.powerMw} mW
                        </div>
                      </>
                    ) : (
                      <div className="text-rose-700 dark:text-rose-400">Supply must exceed Vf</div>
                    )}
                  </div>
                </div>

                {/* 2. Mechanical Gear Ratio & Torque */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] p-4 space-y-3 text-xs">
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                    Gear Ratio &amp; Output Torque
                  </h3>
                  <div className="space-y-2">
                    <div>
                      <div className="flex justify-between">
                        <label htmlFor="calc-torque" className="text-slate-600 dark:text-slate-400">
                          Motor Torque (N·m)
                        </label>
                        <span className="font-mono tabular-nums">{motorTorque.toFixed(2)}</span>
                      </div>
                      <input
                        id="calc-torque"
                        type="range"
                        min={0.1}
                        max={3.0}
                        step={0.1}
                        value={motorTorque}
                        onChange={(e) => setMotorTorque(Number(e.target.value))}
                        className="w-full accent-cyan-600"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between">
                        <label htmlFor="calc-driver" className="text-slate-600 dark:text-slate-400">
                          Driver Teeth
                        </label>
                        <span className="font-mono tabular-nums">{driverTeeth}T</span>
                      </div>
                      <input
                        id="calc-driver"
                        type="range"
                        min={8}
                        max={40}
                        value={driverTeeth}
                        onChange={(e) => setDriverTeeth(Number(e.target.value))}
                        className="w-full accent-cyan-600"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between">
                        <label htmlFor="calc-driven" className="text-slate-600 dark:text-slate-400">
                          Driven Teeth
                        </label>
                        <span className="font-mono tabular-nums">{drivenTeeth}T</span>
                      </div>
                      <input
                        id="calc-driven"
                        type="range"
                        min={12}
                        max={96}
                        value={drivenTeeth}
                        onChange={(e) => setDrivenTeeth(Number(e.target.value))}
                        className="w-full accent-cyan-600"
                      />
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700 font-mono text-slate-900 dark:text-slate-100">
                    <div>Ratio = {gearCalc.ratio}:1</div>
                    <div className="text-cyan-700 dark:text-cyan-400 font-semibold">
                      Out = {gearCalc.outputTorqueNm} N·m (85% η)
                    </div>
                  </div>
                </div>

                {/* 3. Live PID Step Response Visualizer */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] p-4 space-y-3 text-xs">
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                    PID Step-Response Tuner
                  </h3>
                  <div className="space-y-2">
                    <div>
                      <div className="flex justify-between">
                        <label htmlFor="calc-kp" className="text-slate-600 dark:text-slate-400">
                          Proportional Kp
                        </label>
                        <span className="font-mono tabular-nums">{pidKp.toFixed(2)}</span>
                      </div>
                      <input
                        id="calc-kp"
                        type="range"
                        min={0.4}
                        max={5.0}
                        step={0.1}
                        value={pidKp}
                        onChange={(e) => setPidKp(Number(e.target.value))}
                        className="w-full accent-cyan-600"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between">
                        <label htmlFor="calc-kd" className="text-slate-600 dark:text-slate-400">
                          Derivative Kd
                        </label>
                        <span className="font-mono tabular-nums">{pidKd.toFixed(2)}</span>
                      </div>
                      <input
                        id="calc-kd"
                        type="range"
                        min={0.05}
                        max={2.0}
                        step={0.05}
                        value={pidKd}
                        onChange={(e) => setPidKd(Number(e.target.value))}
                        className="w-full accent-cyan-600"
                      />
                    </div>
                  </div>
                  <div className="rounded bg-[#050B16] border border-slate-800 p-2">
                    <svg viewBox="0 0 320 90" className="w-full h-16" aria-label="PID response curve">
                      <line
                        x1="0"
                        y1="28"
                        x2="320"
                        y2="28"
                        stroke="#475569"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                      <polyline fill="none" stroke="#22d3ee" strokeWidth="2" points={pidCurvePoints} />
                    </svg>
                  </div>
                </div>
              </div>
            </section>
          </main>
        </div>
      )}

      {/* SECTION 2: EMBEDDED VIDEO LECTURES */}
      {majorSection === 'videos' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {activeMajorProfile.videos.map((vid) => (
            <article
              key={vid.id}
              className="rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] overflow-hidden shadow-xs flex flex-col"
            >
              <div className="aspect-video bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube-nocookie.com/embed/${vid.youtubeId}`}
                  title={vid.title}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                    <span className={activeMajorProfile.accentTextClass}>{vid.instructor}</span>
                    <span>{vid.duration}</span>
                  </div>
                  <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
                    {vid.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {vid.topicSummary}
                  </p>
                </div>
                <div className="pt-2">
                  <a
                    href={`https://www.youtube.com/watch?v=${vid.youtubeId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-700 dark:text-cyan-400 hover:underline"
                  >
                    <span>Watch full lecture on YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* SECTION 3: FREE UNIVERSITY COURSE LINKS */}
      {majorSection === 'courses' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {activeMajorProfile.courseLinks.map((course) => (
            <article
              key={course.url}
              className="rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 space-y-4 shadow-xs flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span className={`font-semibold ${activeMajorProfile.accentTextClass}`}>
                    {course.provider}
                  </span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                    FREE OPEN COURSE
                  </span>
                </div>
                <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
                  {course.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {course.description}
                </p>
              </div>
              <div className="pt-2">
                <a
                  href={course.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B162C] dark:bg-cyan-600 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-cyan-500 transition-colors"
                >
                  <span>Open University Course</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* SECTION 4: INTERACTIVE GRADED HOMEWORK SETS */}
      {majorSection === 'homework' && (
        <section className="space-y-5">
          {activeMajorProfile.homework.map((hw) => {
            const done = completedHomeworkIds.includes(hw.id);
            const result = hwResults[hw.id];
            const showHint = !!hwShowHint[hw.id];
            const showSol = !!hwShowSolution[hw.id];

            return (
              <article
                key={hw.id}
                className="rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 space-y-4 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                      <span className={`font-semibold ${activeMajorProfile.accentTextClass}`}>
                        {hw.type === 'numeric' ? 'NUMERIC PROBLEM' : 'CONCEPTUAL PROBLEM'}
                      </span>
                      {done && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                            COMPLETED
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="text-base sm:text-lg font-display font-bold text-slate-900 dark:text-white mt-0.5">
                      {hw.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleHomeworkComplete(hw.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors self-start ${
                      done
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white dark:bg-[#081020] border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-500'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{done ? 'Submitted' : 'Mark Done'}</span>
                  </button>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {hw.prompt}
                </p>

                {hw.type === 'numeric' ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <label htmlFor={`hw-input-${hw.id}`} className="sr-only">
                      Answer for {hw.title}
                    </label>
                    <input
                      id={`hw-input-${hw.id}`}
                      type="text"
                      inputMode="decimal"
                      value={hwInputs[hw.id] ?? ''}
                      onChange={(e) =>
                        setHwInputs((prev) => ({ ...prev, [hw.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleCheckHomework(hw);
                        }
                      }}
                      placeholder={`Enter value (${hw.unit ?? ''})`}
                      className="w-48 px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-[#081020] text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
                    />
                    {hw.unit && (
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        {hw.unit}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCheckHomework(hw)}
                      className="px-4 py-2 rounded-lg bg-[#0B162C] dark:bg-cyan-600 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-cyan-500 transition-colors"
                    >
                      Check Answer
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(hw.choices ?? []).map((choice, idx) => {
                        const selected = hwChoices[hw.id] === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              setHwChoices((prev) => ({ ...prev, [hw.id]: idx }))
                            }
                            className={`text-left px-3.5 py-2.5 text-xs rounded-lg border transition-colors ${
                              selected
                                ? 'bg-cyan-50 dark:bg-cyan-950/50 border-cyan-600 text-cyan-950 dark:text-cyan-100 font-semibold'
                                : 'bg-slate-50 dark:bg-[#081020] border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-500'
                            }`}
                          >
                            {choice}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCheckHomework(hw)}
                      className="px-4 py-2 rounded-lg bg-[#0B162C] dark:bg-cyan-600 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-cyan-500 transition-colors"
                    >
                      Check Answer
                    </button>
                  </div>
                )}

                {result && (
                  <div
                    className={`text-xs font-medium px-3 py-2 rounded-lg border ${
                      result.checked && result.correct
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-800 dark:text-emerald-200'
                        : 'bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-800 dark:text-rose-200'
                    }`}
                  >
                    {result.feedback}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setHwShowHint((prev) => ({ ...prev, [hw.id]: !prev[hw.id] }))
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-300"
                  >
                    <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setHwShowSolution((prev) => ({ ...prev, [hw.id]: !prev[hw.id] }))
                    }
                    className="text-xs font-medium text-cyan-700 dark:text-cyan-400 hover:underline"
                  >
                    {showSol ? 'Hide Worked Solution' : 'Reveal Worked Solution'}
                  </button>
                </div>

                {showHint && (
                  <div className="rounded-lg border border-amber-300/70 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3 text-xs text-amber-950 dark:text-amber-100">
                    <span className="font-semibold">Hint: </span>
                    {hw.hint}
                  </div>
                )}

                {showSol && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] p-3 text-xs text-slate-700 dark:text-slate-200 space-y-1">
                    <div>
                      <span className="font-semibold text-cyan-700 dark:text-cyan-400">
                        Worked Solution:{' '}
                      </span>
                      {hw.workedSolution}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      Workbench Lab Assignment: {hw.labTask}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
