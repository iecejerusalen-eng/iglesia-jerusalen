import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { DailyVerseSection } from './DailyVerseSection';

const mocks = vi.hoisted(() => ({
  verse: { verseData: { text: 'Jehová es mi pastor; nada me faltará.', reference: 'Salmos 23:1', bookName: 'Salmos' } as {text:string;reference:string;bookName:string} | null, loading:false, error:null as string|null, fetchRandomVerse:vi.fn() },
  success:vi.fn(), error:vi.fn(), copy:vi.fn(),
}));
vi.mock('../hooks/useDailyVerse', () => ({ useDailyVerse: () => mocks.verse }));
vi.mock('../../../store/useAuthStore', () => ({ useAuthStore: () => ({firstName:'Ana'}) }));
vi.mock('sonner', () => ({ toast: {success:mocks.success,error:mocks.error} }));
vi.mock('../../../components/ui/BibleVerseLink', () => ({default: ({reference}:{reference:string}) => <a href="/recursos/biblia">{reference}</a>}));

const show = () => render(<MemoryRouter><DailyVerseSection /></MemoryRouter>);
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} });
  mocks.verse.loading=false; mocks.verse.error=null;
  mocks.verse.verseData={text:'Jehová es mi pastor; nada me faltará.',reference:'Salmos 23:1',bookName:'Salmos'};
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:mocks.copy}});
  mocks.copy.mockResolvedValue(undefined);
});

describe('DailyVerseSection', () => {
  it('keeps the complete verse readable and copies its real text and reference', async () => {
    show();
    expect(screen.getByText('Ana, este versículo es para ti')).toBeInTheDocument();
    expect(screen.getByText(mocks.verse.verseData!.text)).toHaveAttribute('href',expect.stringContaining('libro=salmos'));
    fireEvent.click(screen.getByRole('button',{name:'Copiar versículo'}));
    await waitFor(() => expect(mocks.success).toHaveBeenCalled());
    expect(mocks.copy).toHaveBeenCalledWith('"Jehová es mi pastor; nada me faltará." - Salmos 23:1');
  });
  it('offers the actual Bible reference even when fetching the text failed', () => {
    mocks.verse.error='No se pudo cargar el texto del versículo';
    mocks.verse.verseData={text:'',reference:'Salmos 23:1',bookName:'Salmos'};
    show();
    expect(screen.getByText(mocks.verse.error)).toBeInTheDocument();
    expect(screen.getByRole('link',{name:'Salmos 23:1'})).toBeInTheDocument();
    expect(screen.getByRole('button',{name:'Copiar versículo'})).toBeDisabled();
    fireEvent.click(screen.getByRole('button',{name:'Leer otro versículo'}));
    expect(mocks.verse.fetchRandomVerse).toHaveBeenCalledTimes(1);
  });
  it('prevents overlapping requests while loading and announces progress', () => {
    mocks.verse.loading=true;
    show();
    expect(screen.getByRole('status',{name:'Cargando versículo'})).toBeInTheDocument();
    expect(screen.getByRole('button',{name:'Leer otro versículo'})).toBeDisabled();
    fireEvent.click(screen.getByRole('button',{name:'Leer otro versículo'}));
    expect(mocks.verse.fetchRandomVerse).not.toHaveBeenCalled();
  });
  it('reports clipboard failure instead of claiming success', async () => {
    mocks.copy.mockRejectedValue(new Error('denied'));
    show();
    fireEvent.click(screen.getByRole('button',{name:'Copiar versículo'}));
    await waitFor(() => expect(mocks.error).toHaveBeenCalledWith('No se pudo copiar el versículo'));
    expect(mocks.success).not.toHaveBeenCalled();
  });
});
