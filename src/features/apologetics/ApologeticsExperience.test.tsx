// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import ApologeticsHub from '../../pages/public/ApologeticsHub';
import { apologeticsTopics, getApologeticsTopic } from './content';

describe('Apologética: contraste de fuentes', () => {
  it('permite revisar el dilema con el texto primario y una respuesta islámica', () => {
    const topic = getApologeticsTopic('musulmanes')!;
    expect(topic.sections.some((section) => section.id === 'dilema-escrituras')).toBe(true);
    expect(topic.sources.some((source) => source.url.includes('quran.com/5/46-48'))).toBe(true);
    expect(topic.sources.some((source) => source.url.includes('islamqa.info'))).toBe(true);
  });

  it('distingue los comentarios críticos de las fuentes institucionales y académicas', () => {
    const sources = apologeticsTopics.flatMap((topic) => topic.sources);
    for (const domain of ['gotquestions.org', 'protestantedigital.com', 'artlicursi.com', 'laicismo.org']) {
      const source = sources.find((item) => item.url.includes(domain));
      expect(source, domain).toBeDefined();
      expect(source?.kind).toBe('comentario');
    }
    expect(sources.some((source) => source.url.includes('quora.com'))).toBe(false);
  });
});

afterEach(cleanup);

function renderHub() {
  return render(<HelmetProvider><MemoryRouter><ApologeticsHub /></MemoryRouter></HelmetProvider>);
}

describe('Apologética: encontrar una lectura', () => {
  it('presenta siete guías y una ilustración editorial identificada', () => {
    renderHub();
    expect(screen.getAllByRole('article')).toHaveLength(7);
    expect(screen.getByRole('img', { name: /libro abierto.*ilustración/i })).toBeTruthy();
  });

  it('encuentra un tema dentro del estudio y permite volver al catálogo completo', () => {
    renderHub();
    fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar en las guías' }), { target: { value: '1975' } });
    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(1);
    expect(within(cards[0]).getByRole('heading', { name: /testigos de jehová/i })).toBeTruthy();
    const clear = screen.getByRole('button', { name: 'Limpiar búsqueda' });
    clear.focus();
    fireEvent.click(clear);
    expect(document.activeElement).toBe(screen.getByRole('searchbox', { name: 'Buscar en las guías' }));
    expect(screen.getAllByRole('article')).toHaveLength(7);
  });

  it('normaliza acentos y muestra un vacío recuperable', () => {
    renderHub();
    const input = screen.getByRole('searchbox', { name: 'Buscar en las guías' });
    fireEvent.change(input, { target: { value: 'PURGATORIO' } });
    expect(screen.getAllByRole('article')).toHaveLength(1);
    fireEvent.change(input, { target: { value: 'xyzsinresultados' } });
    expect(screen.queryAllByRole('article')).toHaveLength(0);
    expect(screen.getByText('No encontramos una guía con esa búsqueda.')).toBeTruthy();
    const reset = screen.getByRole('button', { name: 'Ver todas las guías' });
    reset.focus();
    fireEvent.click(reset);
    expect(document.activeElement).toBe(input);
    expect(screen.getAllByRole('article')).toHaveLength(7);
    fireEvent.change(input, { target: { value: 'coran' } });
    expect(screen.getAllByRole('article').some((card) => card.textContent?.includes('musulmanes'))).toBe(true);
  });
});
