import { portfolioConfig, sortExperience } from '../data/config.js';

const SITE_URL = 'https://its-apoorv.me';

/**
 * Builds the structured JSON payload for AI agents & scrapers (/agent.json).
 * Reads directly from portfolioConfig so UI and agent data stay 100% consistent.
 */
export function buildAgentJson(config = portfolioConfig) {
  const { personal, about, skills, experience, projects, services, blogs } = config;
  const bio = Array.isArray(about) ? about : [];

  return {
    schema_version: '1.2',
    generated_at: new Date().toISOString(),
    site_url: SITE_URL,
    endpoints: {
      llms_txt: `${SITE_URL}/llms.txt`,
      llms_full_txt: `${SITE_URL}/llms-full.txt`,
      agent_json: `${SITE_URL}/agent.json`,
      well_known_agent_json: `${SITE_URL}/.well-known/agent.json`,
      agent_page: `${SITE_URL}/agent`,
      resume_page: `${SITE_URL}/resume`,
      blog_page: `${SITE_URL}/blog`,
      sitemap: `${SITE_URL}/sitemap.xml`
    },
    person: {
      name: personal.name,
      title: personal.title,
      email: personal.email,
      location: personal.location,
      available_for_work: Boolean(personal.available),
      bio,
      photo_url: personal.photo_url?.startsWith('http')
        ? personal.photo_url
        : `${SITE_URL}${personal.photo_url || '/profile.jpg'}`,
      resume_url: personal.resume_url,
      socials: {
        github: personal.github_url || personal.socials?.github,
        linkedin: personal.linkedin_url || personal.socials?.linkedin,
        twitter: personal.twitter_url || personal.socials?.twitter,
        leetcode: personal.socials?.leetcode,
        codeforces: personal.socials?.codeforces,
        buy_me_a_coffee: personal.buy_me_a_coffee_url || personal.socials?.coffee
      }
    },
    skills: (skills || []).map((group) => ({
      category: group.category,
      items: (group.items || []).map((i) => i.item)
    })),
    experience: sortExperience(experience || []).map(({ company, role, duration, description }) => ({
      company,
      role,
      duration,
      description
    })),
    projects: (projects || []).map((p) => ({
      id: p.id,
      title: p.title,
      featured: Boolean(p.featured),
      type: p.type,
      summary: p.description,
      details: p.long_description,
      tech_stack: p.tech || [],
      github_url: p.github_url,
      live_url: p.live_url
    })),
    services: (services || []).map(({ title, description }) => ({
      title,
      description
    })),
    blog_posts: (blogs || []).map(({ id, title, date, read_time, tags, excerpt, content }) => ({
      id,
      title,
      url: `${SITE_URL}/blog/${id}`,
      date,
      read_time,
      tags: tags || [],
      excerpt,
      content
    }))
  };
}

/**
 * Builds the concise /llms.txt index following the llms.txt specification.
 */
export function buildLlmsTxt(config = portfolioConfig) {
  const { personal, about, skills, experience, projects, blogs } = config;
  const bioLead = Array.isArray(about) && about.length > 0 ? about[0] : '';
  const skillNames = (skills || [])
    .flatMap((g) => (g.items || []).map((i) => i.item))
    .join(', ');

  return [
    `# ${personal.name}`,
    '',
    `> ${personal.title} based in ${personal.location}. Available for opportunities: ${personal.available ? 'Yes' : 'No'}.`,
    '',
    bioLead,
    '',
    `- Email: ${personal.email}`,
    `- Website: ${SITE_URL}`,
    `- GitHub: ${personal.github_url}`,
    `- LinkedIn: ${personal.linkedin_url}`,
    `- X / Twitter: ${personal.twitter_url}`,
    `- LeetCode: ${personal.socials?.leetcode || ''}`,
    `- Codeforces: ${personal.socials?.codeforces || ''}`,
    `- Resume: ${personal.resume_url}`,
    `- Core Skills: ${skillNames}`,
    '',
    '## Machine-Readable Endpoints',
    `- [Full Markdown Context](${SITE_URL}/llms-full.txt): Complete portfolio data (bio, skills, experience, projects, services, blogs) in Markdown`,
    `- [Structured JSON Profile](${SITE_URL}/agent.json): Complete portfolio payload in JSON`,
    `- [Well-Known Agent JSON](${SITE_URL}/.well-known/agent.json): Standard discovery endpoint`,
    `- [Agent Mode Page](${SITE_URL}/agent): Clean HTML view designed for AI agents and scrapers`,
    '',
    '## Experience Highlights',
    ...sortExperience(experience || []).map((e) => `- **${e.role}** at ${e.company} (${e.duration}): ${e.description}`),
    '',
    '## Featured Projects',
    ...(projects || [])
      .filter((p) => p.featured)
      .map((p) => `- [${p.title}](${p.live_url || p.github_url}): ${p.description} (Tech: ${(p.tech || []).join(', ')})`),
    '',
    '## Blog Posts',
    ...(blogs || []).map((b) => `- [${b.title}](${SITE_URL}/blog/${b.id}) (${b.date}): ${b.excerpt}`),
    ''
  ].join('\n');
}

/**
 * Builds the complete /llms-full.txt Markdown document with all portfolio data.
 */
export function buildLlmsFullTxt(config = portfolioConfig) {
  const { personal, about, skills, experience, projects, services, blogs } = config;
  const bio = Array.isArray(about) ? about : [];

  const lines = [
    `# ${personal.name} — Complete Portfolio & Developer Profile`,
    '',
    `> ${personal.title}`,
    '',
    '## About',
    ...bio,
    '',
    '## Personal & Contact',
    `- **Name**: ${personal.name}`,
    `- **Role**: ${personal.title}`,
    `- **Location**: ${personal.location}`,
    `- **Availability**: ${personal.available ? 'Available for onsite & remote opportunities' : 'Currently unavailable'}`,
    `- **Email**: ${personal.email}`,
    `- **Website**: ${SITE_URL}`,
    `- **Resume**: ${personal.resume_url}`,
    `- **GitHub**: ${personal.github_url}`,
    `- **LinkedIn**: ${personal.linkedin_url}`,
    `- **X / Twitter**: ${personal.twitter_url}`,
    `- **LeetCode**: ${personal.socials?.leetcode || ''}`,
    `- **Codeforces**: ${personal.socials?.codeforces || ''}`,
    `- **Buy Me a Coffee**: ${personal.buy_me_a_coffee_url || ''}`,
    '',
    '## Skills & Technologies',
    ...(skills || []).map(
      (g) => `- **${g.category}**: ${(g.items || []).map((i) => i.item).join(', ')}`
    ),
    '',
    '## Work Experience',
    ...sortExperience(experience || []).flatMap((e) => [
      `### ${e.role} — ${e.company} (${e.duration})`,
      e.description,
      ''
    ]),
    '## Projects',
    ...(projects || []).flatMap((p) => [
      `### ${p.title}${p.featured ? ' [Featured]' : ''}`,
      `- **Tech Stack**: ${(p.tech || []).join(', ')}`,
      p.live_url ? `- **Live URL**: ${p.live_url}` : null,
      p.github_url ? `- **GitHub**: ${p.github_url}` : null,
      '',
      p.long_description || p.description,
      ''
    ].filter((x) => x !== null)),
    '## Services',
    ...(services || []).flatMap((s) => [`### ${s.title}`, s.description, '']),
    '## Blog Posts',
    ...(blogs || []).flatMap((b) => [
      `### ${b.title} (${b.date} · ${b.read_time})`,
      `- **URL**: ${SITE_URL}/blog/${b.id}`,
      `- **Tags**: ${(b.tags || []).join(', ')}`,
      '',
      b.content || b.excerpt,
      ''
    ])
  ];

  return lines.join('\n');
}
