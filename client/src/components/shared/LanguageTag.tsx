import { languageColor } from '@/config/constants';
import { cn } from '@/utils/cn';

export function LanguageTag({ language, className }: { language: string; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs text-carbon', className)}>
      <span className="h-2 w-2 shrink-0" style={{ backgroundColor: languageColor(language) }} aria-hidden />
      {language}
    </span>
  );
}
