import { useEffect, useMemo, useState } from "react";
import Layout from "@/components/app/Layout";
import PdfViewer from "@/components/app/PdfViewer";
import QuizPanel from "@/components/app/QuizPanel";
import ChatPanel from "@/components/app/ChatPanel";
import ProgressDashboard from "@/components/app/ProgressDashboard";
import { Button } from "@/components/ui/button";
import { listPdfs, savePdfFile, savePdfFromUrl } from "@/services/pdfStorage";

export default function Index() {
  const [activeTab, setActiveTab] = useState<
    "pdf" | "quiz" | "chat" | "progress"
  >("pdf");
  const [selectedPdf, setSelectedPdf] = useState<string | undefined>(
    new URLSearchParams(location.search).get("pdf") || undefined,
  );
  const [pdfName, setPdfName] = useState<string | undefined>(undefined);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get("pdf") || undefined;
    setSelectedPdf(id);
    (async () => {
      if (!id) return setPdfName(undefined);
      const items = await listPdfs();
      const found = items.find((i) => i.id === id);
      setPdfName(found?.name);
    })();
  }, [location.search]);

  return (
    <Layout
      onUploadPdf={async (f) => {
        const meta = await savePdfFile(f);
        setSelectedPdf(meta.id);
        history.replaceState(null, "", `/?pdf=${meta.id}`);
        setPdfName(meta.name);
      }}
      onAddPdfUrl={async (u) => {
        const meta = await savePdfFromUrl(u);
        setSelectedPdf(meta.id);
        history.replaceState(null, "", `/?pdf=${meta.id}`);
        setPdfName(meta.name);
      }}
      selectedPdfName={pdfName}
    >
      <section className="max-w-screen-2xl mx-auto p-4 space-y-4">
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 via-sky-500 to-emerald-500 bg-clip-text text-transparent">
              NCERT Revision Hub
            </h1>
            <p className="text-muted-foreground mt-1">
              AI-Powered Web App for Student Revision
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant={activeTab === "pdf" ? "default" : "secondary"}
              onClick={() => setActiveTab("pdf")}
            >
              PDF View
            </Button>
            <Button
              variant={activeTab === "quiz" ? "default" : "secondary"}
              onClick={() => setActiveTab("quiz")}
            >
              Quiz
            </Button>
            <Button
              variant={activeTab === "chat" ? "default" : "secondary"}
              onClick={() => setActiveTab("chat")}
            >
              Chat
            </Button>
            <Button
              variant={activeTab === "progress" ? "default" : "secondary"}
              onClick={() => setActiveTab("progress")}
            >
              Progress
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-h-[60vh]">
          {activeTab === "pdf" && (
            <div className="lg:col-span-2 h-[70vh]">
              <PdfViewer pdfId={selectedPdf} />
            </div>
          )}
          {activeTab === "quiz" && (
            <div className="lg:col-span-2">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="h-[70vh]">
                  <PdfViewer pdfId={selectedPdf} />
                </div>
                <div className="h-[70vh] overflow-auto">
                  <QuizPanel pdfId={selectedPdf} />
                </div>
              </div>
            </div>
          )}
          {activeTab === "chat" && (
            <div className="lg:col-span-2">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="h-[70vh]">
                  <PdfViewer pdfId={selectedPdf} />
                </div>
                <div className="h-[70vh]">
                  <ChatPanel pdfId={selectedPdf} />
                </div>
              </div>
            </div>
          )}
          {activeTab === "progress" && (
            <div className="lg:col-span-2">
              <ProgressDashboard />
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
