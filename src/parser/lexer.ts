export type TokenType =
  | "FIELD"
  | "OPERATOR"
  | "NUMBER"
  | "STRING"
  | "AND"
  | "OR"
  | "LPAREN"
  | "RPAREN"
  | "EOF";

export interface Token {
  type: TokenType;
  value: string;
  position: number;
}

const VALID_FIELDS = ["date", "description", "amount", "category"];

export type LexResult =
  | { success: true; tokens: Token[] }
  | { success: false; error: string; position: number };

export function tokenize(input: string): LexResult {
  const tokens: Token[] = [];
  let pos = 0;
  input = input.trim();

  while (pos < input.length) {
    const remaining = input.slice(pos);
    const startPos = pos;

    const ws = remaining.match(/^\s+/);
    if (ws) {
      pos += ws[0].length;
      continue;
    }

    if (remaining[0] === "(") {
      tokens.push({ type: "LPAREN", value: "(", position: startPos });
      pos++;
      continue;
    }
    if (remaining[0] === ")") {
      tokens.push({ type: "RPAREN", value: ")", position: startPos });
      pos++;
      continue;
    }

    const op = remaining.match(/^(>=|<=|!=|=|>|<)/);
    if (op) {
      tokens.push({ type: "OPERATOR", value: op[0], position: startPos });
      pos += op[0].length;
      continue;
    }

    const num = remaining.match(/^-?\d+(\.\d+)?/);
    if (num) {
      tokens.push({ type: "NUMBER", value: num[0], position: startPos });
      pos += num[0].length;
      continue;
    }

    const str =
      remaining.match(/^"([^"\\]|\\.)*"/) ||
      remaining.match(/^'([^'\\]|\\.)*'/);
    if (str) {
      const value = str[0].slice(1, -1).replace(/\\(.)/g, "$1");
      tokens.push({ type: "STRING", value, position: startPos });
      pos += str[0].length;
      continue;
    }

    if (remaining[0] === '"' || remaining[0] === "'") {
      return {
        success: false,
        error: "Unterminated string literal",
        position: startPos,
      };
    }

    const id = remaining.match(/^[a-zA-Z_][a-zA-Z0-9_]*/);
    if (id) {
      const lower = id[0].toLowerCase();
      let type: TokenType;

      if (lower === "and") type = "AND";
      else if (lower === "or") type = "OR";
      else if (VALID_FIELDS.includes(lower)) type = "FIELD";
      else {
        return {
          success: false,
          error: `Unknown field: "${
            id[0]
          }". Valid fields are: ${VALID_FIELDS.join(", ")}`,
          position: startPos,
        };
      }

      tokens.push({ type, value: lower, position: startPos });
      pos += id[0].length;
      continue;
    }

    return {
      success: false,
      error: `Unexpected character: "${remaining[0]}"`,
      position: startPos,
    };
  }

  tokens.push({ type: "EOF", value: "", position: pos });
  return { success: true, tokens };
}

export class Lexer {
  private input: string;

  constructor(input: string) {
    this.input = input;
  }

  tokenize(): LexResult {
    return tokenize(this.input);
  }
}
