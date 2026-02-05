import type {
  Expression,
  ComparisonExpression,
  LogicalExpression,
} from "../types/ast";
import type { Transaction } from "@/types/transaction";

export type FilterFn = (transaction: Transaction) => boolean;

export function createFilter(ast: Expression): FilterFn {
  return (transaction: Transaction) => evaluate(ast, transaction);
}

function evaluate(expr: Expression, transaction: Transaction): boolean {
  if (expr.type === "comparison") {
    return evaluateComparison(expr, transaction);
  }
  const { operator, left, right } = expr as LogicalExpression;
  const leftResult = evaluate(left, transaction);

  if (operator === "and") return leftResult && evaluate(right, transaction);
  return leftResult || evaluate(right, transaction);
}

function evaluateComparison(
  expr: ComparisonExpression,
  transaction: Transaction
): boolean {
  const fieldName = expr.field as keyof Transaction;
  const fieldValue: string | number = transaction[fieldName] as string | number;
  let compareValue: string | number = expr.value;

  if (fieldName === "amount" && typeof compareValue === "string") {
    const numValue = parseFloat(compareValue);
    if (!isNaN(numValue)) compareValue = numValue;
  }

  if (typeof fieldValue === "string" && typeof compareValue === "string") {
    const fieldLower = fieldValue.toLowerCase();
    const compareLower = compareValue.toLowerCase();
    return applyOperator(fieldLower, compareLower, expr.operator, true);
  }

  if (typeof fieldValue === typeof compareValue) {
    return applyOperator(fieldValue, compareValue, expr.operator, false);
  }

  const strField = String(fieldValue).toLowerCase();
  const strCompare = String(compareValue).toLowerCase();
  return applyOperator(strField, strCompare, expr.operator, true);
}

function applyOperator(
  left: string | number,
  right: string | number,
  operator: string,
  isCaseInsensitive: boolean
): boolean {
  switch (operator) {
    case "=":
      return isCaseInsensitive
        ? (left as string).includes(right as string)
        : left === right;
    case "!=":
      return isCaseInsensitive
        ? !(left as string).includes(right as string)
        : left !== right;
    case ">":
      return left > right;
    case "<":
      return left < right;
    case ">=":
      return left >= right;
    case "<=":
      return left <= right;
    default:
      return false;
  }
}
