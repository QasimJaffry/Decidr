"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Share2 } from "lucide-react";
import { toast } from "sonner";

export function ShareDecisionButton({ decisionId }: { decisionId: string }) {
  const [loading, setLoading] = useState(false);

  async function handleShare() {
    setLoading(true);
    try {
      const res = await fetch(`/api/decisions/${decisionId}/share`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to create link");
      const { url } = await res.json();
      await navigator.clipboard.writeText(url);
      toast.success("Share link copied to clipboard");
    } catch {
      toast.error("Could not create share link");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={handleShare} disabled={loading} className="gap-1.5">
      <Share2 className="h-4 w-4" />
      {loading ? "Creating…" : "Share link"}
    </Button>
  );
}
