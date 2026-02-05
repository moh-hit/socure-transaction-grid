import { useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useTransactionStore } from "@/store/useTransactionStore";
import { validateQuery } from "@/parser";
import { AlertCircle, Search } from "lucide-react";

export function FilterBar() {
  const { query, setQuery } = useTransactionStore();

  const validationResult = useMemo(() => {
    return validateQuery(query);
  }, [query]);

  const hasError = !validationResult.success;

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder='Filter: e.g., amount > 1000 and category = "Travel"'
          className={`pl-10 ${
            hasError ? "border-destructive focus-visible:ring-destructive" : ""
          }`}
        />
      </div>

      {hasError && (
        <Alert variant="destructive" className="py-2 flex items-center">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="ml-2">
            {validationResult.error}
            {validationResult.position !== undefined && (
              <span className="ml-1 text-xs opacity-70">
                (position {validationResult.position})
              </span>
            )}
          </AlertDescription>
        </Alert>
      )}

      {!hasError && query.trim() === "" && (
        <p className="text-xs text-muted-foreground">
          Supported fields: <code className="bg-muted px-1 rounded">date</code>,{" "}
          <code className="bg-muted px-1 rounded">description</code>,{" "}
          <code className="bg-muted px-1 rounded">amount</code>,{" "}
          <code className="bg-muted px-1 rounded">category</code> | Operators:{" "}
          <code className="bg-muted px-1 rounded">=</code>,{" "}
          <code className="bg-muted px-1 rounded">!=</code>,{" "}
          <code className="bg-muted px-1 rounded">&gt;</code>,{" "}
          <code className="bg-muted px-1 rounded">&lt;</code>,{" "}
          <code className="bg-muted px-1 rounded">&gt;=</code>,{" "}
          <code className="bg-muted px-1 rounded">&lt;=</code> | Combine with{" "}
          <code className="bg-muted px-1 rounded">and</code>,{" "}
          <code className="bg-muted px-1 rounded">or</code>
        </p>
      )}
    </div>
  );
}
