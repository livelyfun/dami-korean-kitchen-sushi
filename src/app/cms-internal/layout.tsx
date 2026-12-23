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
    <div className="min-h-screen bg-[#FAF8F4] text-[#141416]">
      {children}
    </div>
  );
}
