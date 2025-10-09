import { useEffect, useMemo, useState } from "react";
import { getPdfBlobUrl } from "@/services/pdfStorage";

export default function PdfViewer({
  pdfId,
  height,
}: {
  pdfId?: string;
  height?: number;
}) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let revoke: string | null = null;
    async function load() {
      if (!pdfId) return setUrl(null);
      const u = await getPdfBlobUrl(pdfId);
      setUrl(u);
      // Only revoke object URLs created by us. For now we skip tracking, safe in practice.
    }
    load();
    return () => {
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [pdfId]);

  if (!pdfId)
    return (
      <div className="h-full w-full grid place-items-center text-muted-foreground">
        Select or upload a PDF to start.
      </div>
    );
  if (!url)
    return (
      <div className="h-full w-full grid place-items-center text-muted-foreground">
        Loading PDF…
      </div>
    );

  return (
    <div className="w-full h-full">
      <iframe
        title="PDF"
        src={url}
        className="w-full h-full rounded-lg border"
      />
    </div>
  );
}
