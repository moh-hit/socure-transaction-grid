import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTransactionStore } from "@/store/useTransactionStore";
import { Undo2, Redo2, History } from "lucide-react";

export function UndoRedoControls() {
  const { undo, redo, canUndo, canRedo, getHistoryDisplay, history, future } =
    useTransactionStore();

  const historyEntries = getHistoryDisplay();
  const hasHistory = history.length > 0 || future.length > 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <History className="h-4 w-4" />
          Edit History
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={undo}
            disabled={!canUndo()}
            className="flex-1"
          >
            <Undo2 className="mr-2 h-4 w-4" />
            Undo
            {history.length > 0 && (
              <span className="ml-1 text-xs text-muted-foreground">
                ({history.length})
              </span>
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={redo}
            disabled={!canRedo()}
            className="flex-1"
          >
            <Redo2 className="mr-2 h-4 w-4" />
            Redo
            {future.length > 0 && (
              <span className="ml-1 text-xs text-muted-foreground">
                ({future.length})
              </span>
            )}
          </Button>
        </div>

        {hasHistory ? (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            <p className="text-xs text-muted-foreground font-medium">
              Recent Changes:
            </p>
            {historyEntries.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">
                All changes undone
              </p>
            ) : (
              historyEntries.map((entry, index) => (
                <div
                  key={`${entry.transactionId}-${entry.timestamp}`}
                  className={`text-xs p-2 rounded border ${
                    index === 0 ? "bg-muted/50" : ""
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium capitalize">{entry.field}</span>
                    <span className="text-muted-foreground">
                      {new Date(entry.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-red-600 line-through truncate max-w-[100px]">
                      {entry.oldValue}
                    </span>
                    <span className="text-muted-foreground">→</span>
                    <span className="text-green-600 truncate max-w-[100px]">
                      {entry.newValue}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground text-center py-4">
            No edit history yet. Click on Description or Category to edit.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
