import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import RichTextRenderer from './RichTextRenderer';

describe('RichTextRenderer', () => {
  it('ajusta los encabezados a la jerarquía de la lección sin saltar niveles', () => {
    render(<RichTextRenderer headingLevel={2} html="<h3>Introducción</h3><h6>Detalle</h6><h3>Cierre</h3>" />);
    expect(screen.getByRole('heading', { name: 'Introducción', level: 2 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Detalle', level: 3 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Cierre', level: 2 })).toBeInTheDocument();
  });

  it('conserva los encabezados cuando no se solicita ajustar su nivel', () => {
    render(<RichTextRenderer html="<h4>Texto original</h4>" />);
    expect(screen.getByRole('heading', { name: 'Texto original', level: 4 })).toBeInTheDocument();
  });

  it('asocia el texto de una tarea con su casilla', () => {
    render(<RichTextRenderer html={'<ul><li><label><input type="checkbox"><span></span></label><div><p>Preparar lectura</p></div></li></ul>'} />);
    expect(screen.getByRole('checkbox', { name: 'Preparar lectura' })).toBeInTheDocument();
  });
});
