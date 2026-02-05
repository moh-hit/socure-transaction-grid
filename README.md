# Transaction Grid

A data grid for managing transactions with filtering, inline editing, and undo/redo. Nothing fancy, just a solid React app that does what it says.

## What it does

The app shows transactions in a grid with date, description, amount, and category columns. You can click column headers to sort, and it paginates at 10 items per page. Click on a description or category cell to edit it inline. There's a custom query language for filtering, and full undo/redo support that keeps the last 10 edits.

## Tech Stack

React 19.2, TypeScript, Vite, Tailwind, TanStack Table, shadcn/ui and Zustand.

## Getting Started

You'll need Node 18+ and Yarn.

```bash
yarn install
yarn dev
```

That's it. Open http://localhost:5173

For production, run `yarn build` then `yarn preview`.

## Scripts

Run `yarn dev` for the dev server with hot reload. Use `yarn build` for type checking and production build, `yarn preview` to preview the production build locally, and `yarn lint` to run ESLint.

## Project Structure

The `src/components` folder has the UI stuff. There's a `ui` subfolder with shadcn components like button, input, and table. `DataGrid.tsx` is the main grid using TanStack Table, `EditableCell.tsx` handles click-to-edit, `FilterBar.tsx` is the query input with error display, and `UndoRedoControls.tsx` manages undo/redo.

The `src/parser` folder has the query language implementation. `lexer.ts` turns the query string into tokens, `parser.ts` turns tokens into an AST, and `evaluator.ts` turns the AST into a filter function.

State management lives in `src/store/useTransactionStore.ts` - that's the Zustand store with undo/redo baked in. Types are in `src/types` and sample data is in `src/data/mockData.ts`.

## The Query Language

The filter bar takes a simple query language.

You can filter on `date` (YYYY-MM-DD format), `description` (case-insensitive partial match), `amount` (numeric), and `category` (same as description).

Operators are `=`, `!=`, `>`, `<`, `>=`, and `<=`. Combine conditions with `and` and `or`, and use parentheses for grouping.

Some examples:

```bash
amount > 1000
category = "Travel"
amount >= 500 and category = "Travel"
(category = "Travel" or category = "Meals") and amount > 100
```

String matching uses contains, so `category = "Trav"` will match "Travel".

## How it works

### Query Parser

User types a query, the lexer tokenizes it, the parser builds an AST, and the evaluator creates a filter function.

So something like `amount > 1000 and category = "Travel"` becomes tokens, then an AST with a logical AND expression containing two comparison expressions, then finally a function that checks each transaction.

### How it parses

Take this query: `amount > 500 and (category = "Travel" or category = "Meals")`

First the lexer breaks it into tokens - FIELD for amount, OPERATOR for >, NUMBER for 500, AND keyword, LPAREN, and so on.

Then the parser builds a tree. At the top is an AND node. Its left child is the comparison "amount > 500". Its right child is an OR node, which has two comparison children for the category checks.

Finally the evaluator walks this tree and builds a filter function that checks each transaction against the conditions.

### Tokens

The lexer produces FIELD tokens like `amount` or `category`, OPERATOR tokens like `>` or `<=`, NUMBER tokens for numeric values, STRING tokens for quoted text, AND and OR keywords, LPAREN and RPAREN for parentheses, and EOF to mark the end.

### State

Zustand handles everything. The store has `transactions` (the data), `query` (current filter string), and `history`/`future` for undo/redo stacks capped at 10 entries.

Each edit stores what changed - which field, old value, new value - so undo/redo knows exactly what to revert.

### Why these libraries?

TanStack Table is headless so it doesn't force any UI on you, and sorting/pagination just works. Zustand has way less boilerplate than Redux and is perfect for undo/redo patterns. shadcn/ui gives you nice components but you own the code so you can customize everything. Tailwind is required by shadcn anyway and it's fast to work with.

## Config Files

`vite.config.ts` has the Vite config with React plugin and the `@/` path alias. `tsconfig.app.json` sets up strict mode TypeScript for the src folder. `eslint.config.js` configures ESLint with TypeScript and React rules.

The `@/` alias maps to `src/` so you can do `import { Button } from "@/components/ui/button"` instead of relative path hell.
