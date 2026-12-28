import HtmlShell from '@/components/HtmlShell';

// Client reports are written in Arabic.
export default function ReportLayout({ children }) {
  return <HtmlShell lang="ar">{children}</HtmlShell>;
}
