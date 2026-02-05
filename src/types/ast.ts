export type ComparisonOperator = "=" | "!=" | ">" | "<" | ">=" | "<=";
export type LogicalOperator = "and" | "or";

export interface ComparisonExpression {
  type: "comparison";
  field: string;
  operator: ComparisonOperator;
  value: string | number;
}

export interface LogicalExpression {
  type: "logical";
  operator: LogicalOperator;
  left: Expression;
  right: Expression;
}

export type Expression = ComparisonExpression | LogicalExpression;

export type ParseResult =
  | { success: true; ast: Expression }
  | { success: false; error: string; position?: number };
