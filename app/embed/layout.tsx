import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "TokenCost Embed",
  robots: { index: false, follow: false },
};

export default function EmbedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-[320px] max-w-md p-4">{children}</div>
  );
}
