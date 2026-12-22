import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve, join } from 'node:path'
import { makeGif } from './motion.mjs'
import { town } from './town.mjs'
import { bounties } from './bounties.mjs'

const query = `query Profile($after: String) {
  user(login: "nbt2308") {
    contributionsCollection {
      totalCommitContributions
      totalPullRequestReviewContributions
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date weekday contributionLevel } }
      }
    }
    closed: issues(first: 1, states: [CLOSED]) { totalCount }
    fixed: issues(first: 1, states: [CLOSED], labels: ["bug"]) { totalCount }
    requests: pullRequests(first: 1) { totalCount }
    merged: pullRequests(first: 1, states: [MERGED]) { totalCount }
    repositories(first: 100, after: $after, ownerAffiliations: [OWNER], privacy: PUBLIC) {
      pageInfo { hasNextPage endCursor }
      nodes { isFork stargazerCount primaryLanguage { name } }
    }
  }
}`

async function load() {
  let after = null, user
  const repos = []
  do {
    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST', signal: AbortSignal.timeout(30000),
      headers: {Authorization:'Bearer ' + process.env.GITHUB_TOKEN,'Content-Type':'application/json'},
      body: JSON.stringify({query,variables:{after}})
    })
    if (!response.ok) throw Error('GitHub returned '+response.status)
    const result = await response.json()
    if (result.errors?.length) throw Error(result.errors.map(e=>e.message).join('; '))
    user = result.data.user
    repos.push(...user.repositories.nodes)
    const page = user.repositories.pageInfo
    after = page.hasNextPage ? page.endCursor : null
  } while (after)
  return {user, repos}
}

function logPose(streak,active,language) {
  const png = readFileSync(new URL('../compass.png',import.meta.url)).toString('base64')
  const metrics = [[298,streak+(streak===1?' day':' days'),'Current streak'],[494,active+' / 30','Active days'],[698,language,'Top language']]
  const safe = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="803" height="130" viewBox="0 0 803 130">
<title>${metrics.map(([,v,l])=>l+' · '+safe(v)).join(', ')}</title>
<rect width="803" height="130" fill="#070b11"/>
<image width="211" height="130" xlink:href="data:image/png;base64,${png}"/>
<path d="M396 24v82M593 24v82" stroke="#f6bf5a" stroke-width="2"/>
<g font-family="Georgia,Times New Roman,serif" font-weight="bold" text-anchor="middle">
${metrics.map(([x,v,l])=>`<text x="${x}" y="64" font-size="${Math.min(40,Math.floor(316/v.length))}" fill="#ffebc7">${safe(v)}</text>
<text x="${x}" y="96" font-size="21" fill="#f6bf5a">${l}</text>`).join('\n')}
</g></svg>\n`
}

export function render({user,repos},video) {
  const c = user.contributionsCollection
  const {weeks,totalContributions: total} = c.contributionCalendar
  const levels = ['NONE','FIRST_QUARTILE','SECOND_QUARTILE','THIRD_QUARTILE','FOURTH_QUARTILE']
  const days = weeks.flatMap(w=>w.contributionDays)
  if (days.length<365 || days.length>372 || weeks.length<53 || weeks.length>54 ||
      days.some((d,i)=>!levels.includes(d.contributionLevel) || !/^\d{4}-\d{2}-\d{2}$/.test(d.date) ||
        new Date(d.date).getUTCDay()!==d.weekday || (i && Date.parse(d.date)-Date.parse(days[i-1].date)!==86400000))) {
    throw Error('Incomplete contribution calendar')
  }
  let streak=0, best=0, yesterday=0
  for(const day of days) {
    day.level=levels.indexOf(day.contributionLevel)
    yesterday=streak
    streak=day.level ? streak+1 : 0
    best=Math.max(best,streak)
  }
  // An unfinished day should not end yesterday's streak.
  const active=days.slice(-30).filter(d=>d.level).length
  const languages=new Map()
  for(const repo of repos) {
    const name=repo.primaryLanguage?.name
    if (name && !repo.isFork) languages.set(name,(languages.get(name)||0)+1)
  }
  const language=[...languages].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0]?.[0]||'—'
  const values=[
    total, c.totalCommitContributions, repos.reduce((n,r)=>n+r.stargazerCount,0),
    user.closed.totalCount, user.merged.totalCount, user.fixed.totalCount, repos.length,
    user.requests.totalCount, best, c.totalPullRequestReviewContributions
  ]
  if(values.some(v=>!Number.isSafeInteger(v)||v<0)) throw Error('Missing bounty metric')
  return {
    'log.svg':logPose(streak||yesterday,active,language),
    'bounties.svg':bounties(values),
    'festival.svg':town(weeks,total,video)
  }
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const dest=resolve(process.argv[2]||'dist')
  mkdirSync(dest,{recursive:true})
  const files=render(await load(),(...args)=>makeGif(join(dest,'festival.gif'),...args))
  for(const [name,data] of Object.entries(files)){
    writeFileSync(join(dest,name),data)
    console.log(name,data.match(/<title>(.*?)<\/title>/)[1])
  }
}
