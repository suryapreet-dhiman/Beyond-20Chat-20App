import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import { Moon, Sun, Menu } from "lucide-react";

export default function Navbar({
  onToggleSidebar,
  selectedPdfName,
}: {
  onToggleSidebar: () => void;
  selectedPdfName?: string;
}) {
  const { theme, setTheme } = useTheme();
  const isDark = document?.documentElement.classList.contains("dark");
  return (
    <header className="sticky top-0 z-30 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-screen-2xl mx-auto flex h-14 items-center gap-3 px-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
        >
          <Menu />
        </Button>
        <a
          href="/"
          className="flex items-center gap-2 font-extrabold tracking-tight text-lg"
        >
          <span
            className={cn(
              "inline-block bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 bg-clip-text text-transparent",
            )}
          >
            NCERT Revision Hub
          </span>
        </a>
        <div className="ml-auto flex items-center gap-2">
          {selectedPdfName && (
            <span
              className="hidden sm:inline text-sm text-muted-foreground truncate max-w-[40vw]"
              title={selectedPdfName}
            >
              {selectedPdfName}
            </span>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label="Toggle dark mode"
          >
            {isDark ? <Sun /> : <Moon />}
          </Button>
        </div>
      </div>
    </header>
  );
}
