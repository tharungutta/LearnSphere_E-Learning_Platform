const TOPIC_QUESTION_COUNTS = {
  'advanced-trees': 10,
  arrays: 100,
  'binary-search': 100,
  'binary-trees': 17,
  'bit-manipulation': 100,
  bst: 12,
  'dp-1d': 11,
  'dp-2d': 10,
  'dp-knapsack': 13,
  'dp-trees': 10,
  dsu: 9,
  graphs: 12,
  greedy: 10,
  'hash-tables': 10,
  heaps: 11,
  'linked-lists': 100,
  matrices: 100,
  'monotonic-stack': 100,
  mst: 11,
  'prefix-sums': 100,
  'queues-deques': 100,
  'recursion-backtracking': 100,
  'shortest-paths': 14,
  'sliding-window': 100,
  sorting: 100,
  stacks: 100,
  strings: 100,
  'topological-sort': 10,
  tries: 10,
  'two-pointers': 100,
};

const AVAILABLE_TOPIC_IDS = Object.keys(TOPIC_QUESTION_COUNTS);
const TOTAL_QUESTIONS_COUNT = Object.values(TOPIC_QUESTION_COUNTS).reduce((s, c) => s + c, 0);

const problemLoaders = import.meta.glob('./problems/*.json', { import: 'default' });
const QUESTIONS_BY_TOPIC = new Map();
const IN_FLIGHT = new Map();
let allQuestionsCache = null;
let allQuestionsPromise = null;

function mapProblem(problem) {
  return {
    ...problem,
    id: `${problem.topicId}_${problem.slug}`,
    companyTag: problem.companies?.length ? problem.companies.join(', ') : 'Practice',
    sampleArray: problem.sampleArray ?? [],
  };
}

export function getAvailableQuestionTopicIds() {
  return AVAILABLE_TOPIC_IDS;
}

export function getQuestionCountForTopic(topicId) {
  if (topicId === 'All') return TOTAL_QUESTIONS_COUNT;
  return TOPIC_QUESTION_COUNTS[topicId] ?? 0;
}

export function getTotalQuestionsCount() {
  return TOTAL_QUESTIONS_COUNT;
}

export function getCachedQuestionsForTopic(topicId) {
  if (topicId === 'All') return allQuestionsCache ?? [];
  return QUESTIONS_BY_TOPIC.get(topicId) ?? [];
}

export async function loadQuestionsForTopic(topicId) {
  if (topicId === 'All') return loadAllQuestions();
  const cached = QUESTIONS_BY_TOPIC.get(topicId);
  if (cached) return cached;
  if (IN_FLIGHT.has(topicId)) return IN_FLIGHT.get(topicId);
  const loader = problemLoaders[`./problems/${topicId}.json`];
  if (!loader) return [];

  const p = loader()
    .then((raw) => {
      const mapped = (raw || []).map(mapProblem).sort((a, b) => a.number - b.number);
      QUESTIONS_BY_TOPIC.set(topicId, mapped);
      return mapped;
    })
    .finally(() => IN_FLIGHT.delete(topicId));

  IN_FLIGHT.set(topicId, p);
  return p;
}

export async function loadAllQuestions() {
  if (allQuestionsCache) return allQuestionsCache;
  if (allQuestionsPromise) return allQuestionsPromise;

  allQuestionsPromise = Promise.all(AVAILABLE_TOPIC_IDS.map((id) => loadQuestionsForTopic(id)))
    .then((groups) => {
      const merged = groups.flat().sort((a, b) => a.topicId.localeCompare(b.topicId) || a.number - b.number);
      allQuestionsCache = merged;
      return merged;
    })
    .finally(() => { allQuestionsPromise = null; });

  return allQuestionsPromise;
}
