import { Lexer } from "./lexer";
import { Parser } from "./parser";
import { createFilter, type FilterFn } from "./evaluator";
import type { ParseResult, Expression } from "../types/ast";

export type { ParseResult, Expression, FilterFn };
export type {
  ComparisonExpression,
  LogicalExpression,
  ComparisonOperator,
  LogicalOperator,
} from "../types/ast";

export interface QueryResult {
  success: true;
  filter: FilterFn;
  ast: Expression;
}

export interface QueryError {
  success: false;
  error: string;
  position?: number;
}

export type ParseQueryResult = QueryResult | QueryError;

export function parseQuery(query: string): ParseQueryResult {
  const trimmed = query.trim();

  if (trimmed === "") {
    return {
      success: true,
      filter: () => true,
      ast: { type: "comparison", field: "", operator: "=", value: "" },
    };
  }

  const lexer = new Lexer(trimmed);
  const lexResult = lexer.tokenize();

  if (!lexResult.success) {
    return {
      success: false,
      error: lexResult.error,
      position: lexResult.position,
    };
  }

  const parser = new Parser(lexResult.tokens);
  const parseResult = parser.parse();

  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error,
      position: parseResult.position,
    };
  }

  const filter = createFilter(parseResult.ast);

  return {
    success: true,
    filter,
    ast: parseResult.ast,
  };
}

export function validateQuery(
  query: string
): ParseResult | { success: true; ast: null } {
  const trimmed = query.trim();

  if (trimmed === "") {
    return { success: true, ast: null };
  }

  const lexer = new Lexer(trimmed);
  const lexResult = lexer.tokenize();

  if (!lexResult.success) {
    return {
      success: false,
      error: lexResult.error,
      position: lexResult.position,
    };
  }

  const parser = new Parser(lexResult.tokens);
  return parser.parse();
}
