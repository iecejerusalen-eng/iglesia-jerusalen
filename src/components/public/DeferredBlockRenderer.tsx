import { lazy, Suspense, type ComponentProps } from 'react';

const BlockRenderer = lazy(() => import('./BlockRenderer'));
type Props = ComponentProps<typeof import('./BlockRenderer').default>;

export default function DeferredBlockRenderer(props: Props) {
  if (!props.blocks?.length) return null;
  return <Suspense fallback={<p role="status" className="text-sm">Cargando contenido…</p>}><BlockRenderer {...props} /></Suspense>;
}
