import { notFound } from 'next/navigation';

// Any address under a language that isn't a page: app/[lang]/not-found.js,
// in that language.
export default function Missing() {
  notFound();
}
