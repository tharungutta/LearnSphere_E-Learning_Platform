import { loadAllQuestions } from './questionBank';

export const TOP_MNCS = [
  { name: 'Google', slug: 'google', logo: 'G', accent: '#364BE8' },
  { name: 'Amazon', slug: 'amazon', logo: 'A', accent: '#FF926F' },
  { name: 'Microsoft', slug: 'microsoft', logo: 'M', accent: '#0284C7' },
  { name: 'Meta', slug: 'meta', logo: 'M', accent: '#364BE8' },
  { name: 'Apple', slug: 'apple', logo: 'A', accent: '#101626' },
  { name: 'Netflix', slug: 'netflix', logo: 'N', accent: '#DC2626' },
  { name: 'Uber', slug: 'uber', logo: 'U', accent: '#101626' },
  { name: 'Goldman Sachs', slug: 'goldman-sachs', logo: 'GS', accent: '#075985' },
  { name: 'Adobe', slug: 'adobe', logo: 'A', accent: '#E11D48' },
  { name: 'Atlassian', slug: 'atlassian', logo: 'At', accent: '#2563EB' },
  { name: 'Salesforce', slug: 'salesforce', logo: 'S', accent: '#0284C7' },
  { name: 'Oracle', slug: 'oracle', logo: 'O', accent: '#EA580C' },
];

const COMPANY_TARGET_COUNTS = {
  Amazon: 460, Google: 450, Microsoft: 410, Meta: 390, Apple: 320, Uber: 310,
  'Goldman Sachs': 280, Adobe: 270, Oracle: 260, Atlassian: 240, Salesforce: 235, Netflix: 220,
};

const COMPANY_QUESTIONS_CACHE = {};

export function getCompanyQuestionCount(company) {
  return COMPANY_TARGET_COUNTS[company] || 200;
}

export function getCachedQuestionsForCompany(company) {
  return COMPANY_QUESTIONS_CACHE[company] ?? null;
}

function stableHash(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function pickBalancedQuestions(pool, limit, seed, excludeSlugs) {
  if (limit <= 0 || pool.length === 0) return [];
  const byTopic = new Map();
  for (const q of pool) {
    if (excludeSlugs.has(q.slug)) continue;
    const list = byTopic.get(q.topicId) ?? [];
    list.push(q);
    byTopic.set(q.topicId, list);
  }
  const topicKeys = [...byTopic.keys()].sort((a, b) => stableHash(`${seed}:t:${a}`) - stableHash(`${seed}:t:${b}`));
  for (const k of topicKeys) {
    byTopic.get(k).sort((a, b) => stableHash(`${seed}:${a.slug}`) - stableHash(`${seed}:${b.slug}`));
  }

  const picked = [];
  const cursors = new Map(topicKeys.map((k) => [k, 0]));
  while (picked.length < limit) {
    let added = false;
    for (const k of topicKeys) {
      if (picked.length >= limit) break;
      const bucket = byTopic.get(k);
      let idx = cursors.get(k);
      while (idx < bucket.length && excludeSlugs.has(bucket[idx].slug)) idx += 1;
      if (idx < bucket.length) {
        const item = bucket[idx];
        excludeSlugs.add(item.slug);
        picked.push(item);
        cursors.set(k, idx + 1);
        added = true;
      } else {
        cursors.set(k, idx);
      }
    }
    if (!added) break;
  }
  return picked;
}

export async function loadQuestionsForCompany(company) {
  if (!COMPANY_QUESTIONS_CACHE[company]) {
    const allQuestions = await loadAllQuestions();
    const targetCount = COMPANY_TARGET_COUNTS[company] || 200;
    const usedSlugs = new Set();
    const nativeMatches = allQuestions.filter((q) => q.companyTag.split(', ').includes(company));
    let selected = [];
    if (nativeMatches.length > targetCount) {
      selected = pickBalancedQuestions(nativeMatches, targetCount, company, usedSlugs);
    } else {
      for (const q of nativeMatches) {
        if (!usedSlugs.has(q.slug)) { usedSlugs.add(q.slug); selected.push(q); }
      }
      const rem = targetCount - selected.length;
      if (rem > 0) selected.push(...pickBalancedQuestions(allQuestions, rem, company, usedSlugs));
    }
    COMPANY_QUESTIONS_CACHE[company] = selected.map((q, idx) => ({
      ...q,
      id: `${company.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${q.slug}`,
      number: idx + 1,
      company,
    }));
  }
  return COMPANY_QUESTIONS_CACHE[company];
}
