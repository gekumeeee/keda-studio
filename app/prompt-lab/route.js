import { servePromptLab } from '@/lib/promptLab';
import { lite } from '@/lib/promptLab.generated';

// /prompt-lab — the simple Poster Prompt Lab (source: prompt-lab/src).
export function GET(request) {
  return servePromptLab(request, lite);
}
