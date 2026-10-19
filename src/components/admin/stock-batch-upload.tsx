"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  UploadCloud,
  XCircle,
} from "lucide-react";
import { adminImportStockAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";

interface StockBatchUploadProps {
  productId: string;
}

export function StockBatchUpload({ productId }: StockBatchUploadProps) {
  const router = useRouter();
  const [textInput, setTextInput] = useState("");
  const [filename, setFilename] = useState("batch-upload.txt");
  const [isImporting, setIsImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Parse lines
  const rawLines = textInput
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const duplicates = rawLines.filter(
    (item, index) => rawLines.indexOf(item) !== index,
  );
  const uniqueCodes = Array.from(new Set(rawLines));
  const hasDuplicates = duplicates.length > 0;
  const isValid = rawLines.length > 0 && !hasDuplicates;

  async function handleImport() {
    if (!isValid || isImporting) return;

    setIsImporting(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await adminImportStockAction(productId, filename, uniqueCodes);
      if (!res.ok) {
        setError(res.error);
        return;
      }

      setSuccess(`Successfully imported ${res.batch.totalCount} items into batch ${res.batch.id}.`);
      setTextInput("");
      router.refresh();
      setTimeout(() => setSuccess(null), 4000);
    } catch {
      setError("Import failed. Please check file format.");
    } finally {
      setIsImporting(false);
    }
  }

  function handleSampleLoad() {
    const samples = [
      "RIOT-VALO-8821-4492-X1Y2",
      "RIOT-VALO-9912-3301-B4C5",
      "RIOT-VALO-7721-1184-Z9A0",
      "RIOT-VALO-6632-7719-M2N3",
      "RIOT-VALO-5543-8820-K7L8",
    ];
    setTextInput(samples.join("\n"));
    setFilename("sample-codes.txt");
    setError(null);
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-border/80 pb-4">
        <div>
          <h3 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground">
            <UploadCloud className="size-4 text-primary" />
            Batch Code Uploader
          </h3>
          <p className="text-xs text-muted-foreground">
            Paste one code per line, or drop a raw .txt / .csv file. All-or-nothing validation applied.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSampleLoad}
          className="text-xs font-mono text-primary underline underline-offset-2 hover:text-foreground"
        >
          Load 5 Sample Codes
        </button>
      </div>

      <div className="mt-4 space-y-3">
        <textarea
          rows={6}
          value={textInput}
          onChange={(e) => {
            setTextInput(e.target.value);
            setError(null);
            setSuccess(null);
          }}
          placeholder="Paste license keys here, one per line (e.g. RIOT-1000-VP-XXXX-YYYY)..."
          className="w-full rounded-xl border border-border bg-secondary/50 p-3 font-mono text-xs leading-relaxed text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary"
        />

        {/* Validation Bar */}
        {rawLines.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-secondary/40 p-3 text-xs">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-foreground font-mono">
                <FileText className="size-3.5 text-muted-foreground" />
                {rawLines.length} lines parsed
              </span>

              {hasDuplicates ? (
                <span className="flex items-center gap-1 text-danger font-medium">
                  <XCircle className="size-3.5" />
                  {duplicates.length} duplicate(s) found
                </span>
              ) : (
                <span className="flex items-center gap-1 text-success font-medium">
                  <CheckCircle2 className="size-3.5" />
                  0 duplicates (all unique)
                </span>
              )}
            </div>

            <Button
              type="button"
              disabled={!isValid || isImporting}
              onClick={handleImport}
              className="h-8 gap-1.5 rounded-lg text-xs font-semibold shadow-sm"
            >
              {isImporting ? (
                <>
                  <Loader2 className="size-3 animate-spin" />
                  Importing...
                </>
              ) : (
                `Import ${uniqueCodes.length} Codes`
              )}
            </Button>
          </div>
        ) : null}

        {error ? (
          <div className="flex items-center gap-2 rounded-xl border border-danger/40 bg-danger/10 p-3 text-xs text-danger">
            <AlertCircle className="size-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        {success ? (
          <div className="flex items-center gap-2 rounded-xl border border-success/40 bg-success/10 p-3 text-xs text-success">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>{success}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
