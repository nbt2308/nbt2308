import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const path = name => new URL(name, import.meta.url);
const levels = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];

async function calendar() {
  const query = `query {
    user(login: "nbt2308") {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date weekday contributionLevel } }
        }
      }
    }
  }`;
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify({query}),
    signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) throw Error('GitHub returned ' + response.status);
  const result = await response.json();
  if (result.errors) throw Error(result.errors.map(e => e.message).join('; '));
  return result.data.user.contributionsCollection.contributionCalendar;
}

function frame(height, title, asset, width, content) {
  const png = readFileSync(path(asset + '.png')).toString('base64');
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="803" height="${height}" viewBox="0 0 803 ${height}" role="img">
<title>${title}</title>
<rect width="803" height="${height}" fill="#070b10"/>
<image width="${width}" height="${height}" xlink:href="data:image/png;base64,${png}"/>
<g font-family="Georgia, 'Times New Roman', serif" font-weight="bold">
${content}
</g>
</svg>\n`;
}

export function render({weeks, totalContributions: total}) {
  const days = weeks.flatMap(w => w.contributionDays);
  if (!Number.isSafeInteger(total) || total < 0 || days.length < 365 || weeks.length > 54 ||
      days.some((d, i) => !levels.includes(d.contributionLevel) || new Date(d.date).getUTCDay() !== d.weekday ||
        (i && Date.parse(d.date) - Date.parse(days[i-1].date) !== 86400000))) {
    throw Error('Incomplete contribution calendar. Keeping the previous profile.');
  }
  let streak = 0, best = 0;
  for (const day of days) {
    streak = day.contributionLevel === 'NONE' ? 0 : streak + 1;
    best = Math.max(streak, best);
  }
  const active = days.slice(-30).filter(d => d.contributionLevel !== 'NONE').length;
  const summary = `${total} contributions in the last year, best streak of ${best} days, ${active} active days in the last 30`;
  const metrics = [[298, total.toLocaleString('en-US'), 'Contributions'], [496, best + (best === 1 ? ' day' : ' days'), 'Best streak'], [695, active + ' / 30', 'Active days']];
  const stats = frame(130, summary, 'compass', 211,
    '<path d="M396 24v82M596 24v82" stroke="#ecbd59" stroke-width="2"/>\n' +
    metrics.map(([x, value, label]) => `<g text-anchor="middle">
<text x="${x}" y="65" font-size="${String(value).length > 6 ? 36 : 42}" fill="#ffefd0">${value}</text>
<text x="${x}" y="99" font-size="22" fill="#ffca59">${label}</text>
</g>`).join('\n'));

  // Each vertical column is one GitHub week, starting with Sunday.
  const colors = ['#293858', '#e38429', '#ffae33', '#ffda55', '#fff6ac'];
  const windows = [];
  for (let y = 216; y <= 307; y += 13) {
    windows.push(`<path d="M0 ${y}H803" stroke="#050b1c" stroke-width="1.5"/>`);
  }
  weeks.forEach((week, column) => {
    const x = 5 + Math.round(column * 793 / weeks.length);
    if (column % 4 === 0) {
      windows.push(`<path d="M${x-3} 214v95" stroke="#060a15" stroke-width="5"/><path d="M${x-3} 214v95" stroke="#51332a" stroke-width="2"/>`);
      if (column % 8 === 0) windows.push(`<use xlink:href="#lantern" x="${x-3}" y="307"/>`);
    }
    for (const day of week.contributionDays) {
      const y = 218 + 13 * day.weekday;
      const level = levels.indexOf(day.contributionLevel);
      const color = colors[level];
      windows.push(`<rect x="${x}" y="${y}" width="10" height="10" rx="1" fill="${color}" stroke="${color}" stroke-width="3" stroke-opacity="${level ? 0.23 : 0.05}"><title>${day.date}</title></rect>`);
    }
  });
  const night = frame(345, 'Wano at night — ' + summary, 'capital', 803, `
<defs>
  <linearGradient id="wood" x2="0%" y2="100%"><stop stop-color="#181626"/><stop offset=".55" stop-color="#0c1329"/><stop offset="1" stop-color="#2d1a1f"/></linearGradient>
  <linearGradient id="sky"><stop stop-color="#031436"/><stop offset="1" stop-color="#051139"/></linearGradient>
  <radialGradient id="light"><stop stop-color="#fff8c3"/><stop offset=".3" stop-color="#ffa82c" stop-opacity=".75"/><stop offset="1" stop-color="#ff8216" stop-opacity="0"/></radialGradient>
  <g id="lantern"><circle r="10" fill="url(#light)"/><rect x="-2" y="-3" width="4" height="6" rx="1" fill="#fff1a1"/></g>
</defs>
<rect x="67" y="53" width="314" height="27" rx="4" fill="url(#sky)"/>
<text x="71" y="75" fill="#ffd255" font-size="23">${total.toLocaleString('en-US')} contributions · 12 months</text>
<rect y="213" width="803" height="97" fill="url(#wood)"/>
<path d="M0 214H803M0 309H803" stroke="#63412d" stroke-width="2"/>
${windows.join('\n')}`);
  return {stats, night, summary};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const {stats, night, summary} = render(await calendar());
  writeFileSync(path('stats.svg'), stats);
  writeFileSync(path('night.svg'), night);
  console.log(summary);
}
