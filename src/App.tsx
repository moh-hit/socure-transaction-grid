import { FilterBar } from "@/components/FilterBar"
import { DataGrid } from "@/components/DataGrid"
import { UndoRedoControls } from "@/components/UndoRedoControls"

function App() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">
            Transaction Grid
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 space-y-6">
            <FilterBar />

            <DataGrid />
          </div>

          <div className="lg:col-span-1">
            <UndoRedoControls />
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
