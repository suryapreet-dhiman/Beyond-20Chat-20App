import { ReactNode, useState } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

export type LayoutProps = {
  children: ReactNode;
  onUploadPdf?: (file: File) => void;
  onAddPdfUrl?: (url: string) => void;
  pdfsCount?: number;
  selectedPdfName?: string;
};

export default function Layout({
  children,
  onUploadPdf,
  onAddPdfUrl,
  pdfsCount,
  selectedPdfName,
}: LayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        onToggleSidebar={() => setCollapsed((c) => !c)}
        selectedPdfName={selectedPdfName}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          collapsed={collapsed}
          onUploadPdf={onUploadPdf}
          onAddPdfUrl={onAddPdfUrl}
        />
        <main className="flex-1 overflow-auto bg-gradient-to-b from-background to-muted/30">
          {children}
        </main>
      </div>
    </div>
  );
}
