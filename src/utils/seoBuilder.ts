import { ACADEMY_COURSES } from '../data/academyCourses';
import { DIY_BLUEPRINTS } from '../data/diyProjects';
import { HARDWARE_COMPONENTS } from '../data/components';
import { MICROCONTROLLERS } from '../data/mcus';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generateCourseDirectoryHtml(baseUrl = 'http://localhost:3000'): string {
  const courseCards = ACADEMY_COURSES.map(
    (c) => `
      <article class="card">
        <div class="meta">${escapeHtml(c.discipline)} · ${escapeHtml(c.level)} · ${c.lessons.length} lessons</div>
        <h2><a href="/courses/${escapeHtml(c.id)}">${escapeHtml(c.title)}</a></h2>
        <p>${escapeHtml(c.description)}</p>
        <p class="vi">${escapeHtml(c.titleVi ?? c.title)}</p>
      </article>`
  ).join('\n');

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'CircuitForge Academy Courses',
    itemListElement: ACADEMY_COURSES.map((c, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: `${baseUrl}/courses/${c.id}`,
      name: c.title,
    })),
  });

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Embedded Systems, Robotics & Mechatronics Courses — CircuitForge Studio</title>
    <meta name="description" content="Free university-grade embedded systems, electronics, RTOS, MQTT IoT, and PID mechatronics courses with simulator labs." />
    <link rel="canonical" href="${escapeHtml(baseUrl)}/courses" />
    <script type="application/ld+json">${jsonLd}</script>
    <style>
      body{font-family:system-ui,-apple-system,sans-serif;max-width:960px;margin:0 auto;padding:32px 20px;color:#0f172a;background:#f8fafc;line-height:1.6}
      header{border-bottom:1px solid #cbd5e1;padding-bottom:16px;margin-bottom:24px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px}
      a{color:#0e7490;text-decoration:none} a:hover{text-decoration:underline}
      .card{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:18px;margin-bottom:16px}
      .meta{font-family:monospace;font-size:12px;color:#0e7490;text-transform:uppercase}
      .vi{color:#475569;font-size:14px}
      .cta{display:inline-block;background:#0b162c;color:#fff;padding:10px 16px;border-radius:8px;font-size:14px}
    </style>
  </head>
  <body>
    <header>
      <div>
        <h1>CircuitForge Academy — Embedded & Mechatronics Curriculum</h1>
        <p>Crawlable course index · Bilingual EN/VI · Integrated 3D Circuit Simulator</p>
      </div>
      <a class="cta" href="/#academy">Launch Interactive Academy</a>
    </header>
    <main>${courseCards}</main>
  </body>
</html>`;
}

export function generateCoursePageHtml(courseId: string, baseUrl = 'http://localhost:3000'): string | null {
  const course = ACADEMY_COURSES.find((c) => c.id === courseId);
  if (!course) return null;

  const lessonHtml = course.lessons
    .map(
      (l) => `
      <section class="card">
        <h3>${escapeHtml(l.title)}</h3>
        <p>${escapeHtml(l.summary)}</p>
        ${l.titleVi ? `<p class="vi"><strong>Tiếng Việt:</strong> ${escapeHtml(l.titleVi)} — ${escapeHtml(l.summaryVi ?? '')}</p>` : ''}
        <ul>${l.concepts.map((pt) => `<li>${escapeHtml(pt)}</li>`).join('')}</ul>
        ${l.formula ? `<pre>${escapeHtml(l.formula)}</pre>` : ''}
      </section>`
    )
    .join('\n');

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.description,
    provider: {
      '@type': 'Organization',
      name: 'CircuitForge Studio',
      sameAs: baseUrl,
    },
    educationalLevel: course.level,
  });

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(course.title)} — CircuitForge Academy</title>
    <meta name="description" content="${escapeHtml(course.description)}" />
    <link rel="canonical" href="${escapeHtml(baseUrl)}/courses/${escapeHtml(course.id)}" />
    <meta property="og:title" content="${escapeHtml(course.title)}" />
    <meta property="og:description" content="${escapeHtml(course.description)}" />
    <script type="application/ld+json">${jsonLd}</script>
    <style>
      body{font-family:system-ui,-apple-system,sans-serif;max-width:900px;margin:0 auto;padding:32px 20px;color:#0f172a;background:#f8fafc;line-height:1.6}
      .card{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:18px;margin-bottom:16px}
      pre{background:#0f172a;color:#e2e8f0;padding:12px;border-radius:8px;overflow:auto}
      a{color:#0e7490}
      .vi{color:#475569;font-size:14px}
      .cta{display:inline-block;background:#0e7490;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;margin-top:8px}
    </style>
  </head>
  <body>
    <nav><a href="/courses">← All Courses</a> · <a href="/blueprints">DIY Blueprints</a> · <a href="/#academy">Interactive App</a></nav>
    <h1>${escapeHtml(course.title)}</h1>
    <p><strong>Discipline:</strong> ${escapeHtml(course.discipline)} · <strong>Level:</strong> ${escapeHtml(course.level)} · <strong>Prerequisites:</strong> ${escapeHtml(course.prerequisites)}</p>
    <p>${escapeHtml(course.description)}</p>
    <a class="cta" href="/#academy">Run Simulator Labs in Interactive Studio</a>
    <hr />
    ${lessonHtml}
  </body>
</html>`;
}

export function generateBlueprintDirectoryHtml(baseUrl = 'http://localhost:3000'): string {
  const items = DIY_BLUEPRINTS.map(
    (b) => `
      <article class="card">
        <div class="meta">${escapeHtml(b.difficulty)} · ${escapeHtml(b.category)} · Est. ${b.estimatedHours}h</div>
        <h2><a href="/blueprints/${escapeHtml(b.id)}">${escapeHtml(b.title)}</a></h2>
        <p>${escapeHtml(b.summary)}</p>
      </article>`
  ).join('\n');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>DIY IoT & Robotics Hardware Blueprints — CircuitForge Studio</title>
    <meta name="description" content="Step-by-step DIY IoT hardware builds with full BOM parts, schematics, and starter firmware." />
    <link rel="canonical" href="${escapeHtml(baseUrl)}/blueprints" />
    <style>
      body{font-family:system-ui,-apple-system,sans-serif;max-width:960px;margin:0 auto;padding:32px 20px;color:#0f172a;background:#f8fafc;line-height:1.6}
      .card{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:18px;margin-bottom:16px}
      .meta{font-family:monospace;font-size:12px;color:#0e7490}
      a{color:#0e7490;text-decoration:none} a:hover{text-decoration:underline}
    </style>
  </head>
  <body>
    <nav><a href="/#diy-blueprints">← Open Interactive Blueprints</a> · <a href="/courses">Academy Courses</a></nav>
    <h1>DIY IoT & Mechatronics Blueprints</h1>
    ${items}
  </body>
</html>`;
}

export function generateBlueprintPageHtml(blueprintId: string, baseUrl = 'http://localhost:3000'): string | null {
  const bp = DIY_BLUEPRINTS.find((b) => b.id === blueprintId);
  if (!bp) return null;
  const mcu = MICROCONTROLLERS.find((m) => m.id === bp.mcuId);
  const parts = bp.componentIds
    .map((req) => {
      const comp = HARDWARE_COMPONENTS.find((c) => c.id === req.id);
      return comp ? `<li>${req.qty}× ${escapeHtml(comp.name)} (${escapeHtml(comp.sku)})</li>` : '';
    })
    .join('');

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: bp.title,
    description: bp.summary,
    step: bp.steps.map((s, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      name: s.title,
      text: s.detail,
    })),
  });

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(bp.title)} — CircuitForge DIY Blueprint</title>
    <meta name="description" content="${escapeHtml(bp.summary)}" />
    <link rel="canonical" href="${escapeHtml(baseUrl)}/blueprints/${escapeHtml(bp.id)}" />
    <script type="application/ld+json">${jsonLd}</script>
    <style>
      body{font-family:system-ui,-apple-system,sans-serif;max-width:900px;margin:0 auto;padding:32px 20px;color:#0f172a;background:#f8fafc;line-height:1.6}
      pre{background:#0f172a;color:#e2e8f0;padding:12px;border-radius:8px;overflow:auto}
      a{color:#0e7490}
    </style>
  </head>
  <body>
    <nav><a href="/blueprints">← All Blueprints</a> · <a href="/#diy-blueprints">Open in Simulator App</a></nav>
    <h1>${escapeHtml(bp.title)}</h1>
    <p><strong>Level:</strong> ${escapeHtml(bp.difficulty)} · <strong>Controller:</strong> ${escapeHtml(mcu?.name ?? bp.mcuId)} · <strong>Est. Time:</strong> ${bp.estimatedHours} hours</p>
    <p>${escapeHtml(bp.summary)}</p>
    <h2>Bill of Materials</h2>
    <ul><li>1× ${escapeHtml(mcu?.name ?? bp.mcuId)}</li>${parts}</ul>
    <h2>Build Steps</h2>
    <ol>${bp.steps.map((s) => `<li><strong>${escapeHtml(s.title)}:</strong> ${escapeHtml(s.detail)}</li>`).join('')}</ol>
    <h2>Starter Firmware</h2>
    <pre>${escapeHtml(bp.starterCode)}</pre>
  </body>
</html>`;
}

export function generateSitemapXml(baseUrl = 'http://localhost:3000'): string {
  const urls = [
    `${baseUrl}/`,
    `${baseUrl}/courses`,
    `${baseUrl}/blueprints`,
    ...ACADEMY_COURSES.map((c) => `${baseUrl}/courses/${c.id}`),
    ...DIY_BLUEPRINTS.map((b) => `${baseUrl}/blueprints/${b.id}`),
  ];
  const entries = urls
    .map(
      (u) => `  <url>
    <loc>${escapeHtml(u)}</loc>
    <changefreq>weekly</changefreq>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`;
}
