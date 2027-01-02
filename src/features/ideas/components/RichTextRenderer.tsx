import UnifiedRichTextRenderer from '../../../components/common/RichTextRenderer';

interface RichTextRendererProps {
  content: Record<string, unknown> | null;
  fallbackText: string | null;
}

export function RichTextRenderer({ content, fallbackText }: RichTextRendererProps) {
  return <UnifiedRichTextRenderer json={content} fallbackText={fallbackText} />;
}
