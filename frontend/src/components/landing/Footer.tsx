import { Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-brass/30 bg-paper-dark/60 py-8">
      <div className="max-w-4xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-ink-soft font-mono">
        <p>Long Distance Photobooth — built for two, wherever you are.</p>
        <p className="flex items-center gap-1.5">
          made with <Heart className="h-3.5 w-3.5 text-curtain fill-curtain" /> for long-distance love
        </p>
      </div>
    </footer>
  );
}
