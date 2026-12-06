import type { ApologeticsTopic } from './content';

export const APOLOGETICS_IMAGES = {
  hero: '/images/apologetics/estudio-editorial-v01.webp',
  study: '/images/apologetics/contraste-manuscritos-v01.webp',
};
const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');

export function findApologeticsTopics(topics: ApologeticsTopic[], query: string) {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return topics;
  return topics.filter((topic) => {
    const text = normalize([
      topic.title, topic.summary, topic.intro,
      ...topic.sections.flatMap((section) => [section.title, ...section.paragraphs, ...(section.bullets ?? [])]),
      ...topic.sources.flatMap((source) => [source.label, source.description]),
    ].join(' '));
    return terms.every((term) => text.includes(term));
  });
}

export function readingMinutes(topic: ApologeticsTopic) {
  const words = [topic.intro, ...topic.sections.flatMap((section) => [section.title, ...section.paragraphs, ...(section.bullets ?? [])])].join(' ').split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}
export function topicImage(slug: string) {
  return ['fundamentos', 'fe-ciencia-historia', 'hinduismo'].includes(slug) ? APOLOGETICS_IMAGES.hero : APOLOGETICS_IMAGES.study;
}
