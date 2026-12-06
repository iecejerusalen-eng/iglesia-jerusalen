import { describe, expect, it, vi } from 'vitest';
import { answerFromPublicInfo, offlineAssistantAnswer } from './churchAssistantKnowledge';

vi.mock('../../store/useSiteFeatureVisibilityStore', () => ({
  getSiteFeatureVisibility: () => ({ store: false, classroom: false, adminOnboarding: false, toolbox: false }),
}));

describe('respuestas públicas durante el lanzamiento oculto del Aula Virtual', () => {
  it('orienta las consultas sobre clases a programas disponibles sin exponer el acceso oculto', () => {
    const guided = answerFromPublicInfo('¿Cómo ingreso al aula virtual?', {});
    const offline = offlineAssistantAnswer('¿Cómo ingreso al aula virtual?');
    expect(guided).not.toBeNull();
    if (!guided) throw new Error('La respuesta guiada debe atender la consulta sobre formación.');

    for (const answer of [guided, offline]) {
      expect(answer.links.every((link) => link.href !== '/aula-virtual')).toBe(true);
      expect(answer.links.some((link) => link.label.includes('Aula Virtual'))).toBe(false);
    }
  });
});
