import { Button } from "@/components/ui/button";
import {
  listPdfs,
  savePdfFile,
  savePdfFromUrl,
  StoredPdf,
  deletePdf,
} from "@/services/pdfStorage";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";
import {
  FilePlus,
  Upload,
  Trash2,
  Link2,
  BookOpen,
  BarChart3,
  MessageSquare,
} from "lucide-react";

export default function Sidebar({
  collapsed = false,
  onUploadPdf,
  onAddPdfUrl,
}: {
  collapsed?: boolean;
  onUploadPdf?: (file: File) => void;
  onAddPdfUrl?: (url: string) => void;
}) {
  const [pdfs, setPdfs] = useState<StoredPdf[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function refresh() {
    const items = await listPdfs();
    setPdfs(items);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleFile(file?: File) {
    if (!file) return;
    await savePdfFile(file);
    await refresh();
    onUploadPdf?.(file);
  }

  async function handleAddUrl() {
    const url = prompt("Paste a public PDF URL (e.g., NCERT chapter PDF)");
    if (!url) return;
    await savePdfFromUrl(url);
    await refresh();
    onAddPdfUrl?.(url);
  }

  return (
    <aside
      className={cn(
        "border-r bg-sidebar text-sidebar-foreground transition-all duration-200 overflow-hidden",
        collapsed ? "w-14" : "w-72",
      )}
    >
      <div className="p-3 flex items-center gap-2 border-b">
        <Button
          size="sm"
          className="w-full"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="mr-2" /> Add PDF
        </Button>
        <input
          type="file"
          accept="application/pdf"
          className="hidden"
          ref={fileInputRef}
          onChange={(e) => handleFile(e.target.files?.[0] || undefined)}
        />
        <Button
          size="icon"
          variant="outline"
          onClick={handleAddUrl}
          aria-label="Add PDF from URL"
        >
          <Link2 />
        </Button>
      </div>
      <nav className="p-2 space-y-1">
        <div className="px-2 py-1 text-xs uppercase tracking-wide text-muted-foreground">
          Library
        </div>
        {pdfs.length === 0 && (
          <div className="px-2 text-sm text-muted-foreground">
            No PDFs yet. Upload or add from URL.
          </div>
        )}
        {pdfs.map((p) => (
          <PdfItem key={p.id} pdf={p} onDeleted={refresh} />
        ))}
        <div className="h-px bg-border my-3" />
        <div className="px-2 py-1 text-xs uppercase tracking-wide text-muted-foreground">
          Navigation
        </div>
        <div className="grid grid-cols-3 gap-2 px-2 pb-4">
          <Button variant="secondary" size="sm" className="justify-start">
            <BookOpen className="mr-2" />
            PDF
          </Button>
          <Button variant="secondary" size="sm" className="justify-start">
            <MessageSquare className="mr-2" />
            Chat
          </Button>
          <Button variant="secondary" size="sm" className="justify-start">
            <BarChart3 className="mr-2" />
            Progress
          </Button>
        </div>
      </nav>
    </aside>
  );
}

function PdfItem({
  pdf,
  onDeleted,
}: {
  pdf: StoredPdf;
  onDeleted: () => void;
}) {
  const [hover, setHover] = useState(false);

  return (
    <div className="group flex items-center justify-between px-2 py-2 rounded-md hover:bg-accent">
      <a href={`/?pdf=${pdf.id}`} className="truncate text-sm font-medium">
        {pdf.name}
      </a>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          size="icon"
          variant="ghost"
          aria-label="Delete"
          onClick={async () => {
            await deletePdf(pdf.id);
            onDeleted();
          }}
        >
          <Trash2 className="text-destructive" />
        </Button>
      </div>
    </div>
  );
}
