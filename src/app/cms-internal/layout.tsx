import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dami Studio CMS",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CmsInternalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dami-neu min-h-dvh bg-[var(--neu-bg)] text-[var(--neu-text)] transition-colors duration-300">
      {children}
    </div>
  );
}
