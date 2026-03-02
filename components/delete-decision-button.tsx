"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Trash2, Loader2 } from "lucide-react";

export function DeleteDecisionButton({
  decisionId,
  problemStatement,
  variant = "outline",
  size = "sm",
  className,
}: {
  decisionId: string;
  problemStatement: string;
  variant?: "outline" | "ghost" | "destructive";
  size?: "sm" | "default" | "lg";
  className?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm(`Delete this decision?\n\n"${problemStatement.slice(0, 60)}${problemStatement.length > 60 ? "…" : ""}"\n\nThis cannot be undone.`)) {
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/decisions/${decisionId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to delete");
      }
      toast.success("Decision deleted");
      router.push("/dashboard");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to delete decision");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      onClick={handleDelete}
      disabled={loading}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Trash2 className="h-4 w-4" />
      )}
      Delete
    </Button>
  );
}
