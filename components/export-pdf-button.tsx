"use client";

import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";

export function ExportPdfButton() {
  function handleExport() {
    window.print();
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleExport}
      className="gap-1.5 no-print"
    >
      <FileDown className="h-4 w-4" />
      Export PDF
    </Button>
  );
}
