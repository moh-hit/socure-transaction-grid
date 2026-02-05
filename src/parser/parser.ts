import type { Token } from "./lexer"
import type { Expression, ComparisonOperator, ParseResult } from "../types/ast"

export class Parser {
  private tokens: Token[]
  private position: number = 0

  constructor(tokens: Token[]) {
    this.tokens = tokens
  }

  parse(): ParseResult {
    if (
      this.tokens.length === 0 ||
      (this.tokens.length === 1 && this.tokens[0].type === "EOF")
    ) {
      return {
        success: false,
        error: "Empty query",
        position: 0,
      }
    }

    try {
      const ast = this.parseExpression()

      if (this.current().type !== "EOF") {
        return {
          success: false,
          error: `Unexpected token: "${this.current().value}"`,
          position: this.current().position,
        }
      }

      return { success: true, ast }
    } catch (error) {
      if (error instanceof ParseError) {
        return {
          success: false,
          error: error.message,
          position: error.position,
        }
      }
      throw error
    }
  }

  private parseExpression(): Expression {
    return this.parseOr()
  }

  private parseOr(): Expression {
    let left = this.parseAnd()

    while (this.current().type === "OR") {
      this.advance()
      const right = this.parseAnd()
      left = {
        type: "logical",
        operator: "or",
        left,
        right,
      }
    }

    return left
  }

  private parseAnd(): Expression {
    let left = this.parsePrimary()

    while (this.current().type === "AND") {
      this.advance()
      const right = this.parsePrimary()
      left = {
        type: "logical",
        operator: "and",
        left,
        right,
      }
    }

    return left
  }

  private parsePrimary(): Expression {
    if (this.current().type === "LPAREN") {
      this.advance()
      const expr = this.parseExpression()

      if (this.current().type !== "RPAREN") {
        throw new ParseError(
          "Expected closing parenthesis",
          this.current().position
        )
      }
      this.advance()
      return expr
    }

    return this.parseComparison()
  }

  private parseComparison(): Expression {
    const fieldToken = this.current()

    if (fieldToken.type !== "FIELD") {
      throw new ParseError(
        `Expected field name (date, description, amount, category), got "${
          fieldToken.value || fieldToken.type
        }"`,
        fieldToken.position
      )
    }
    this.advance()

    const operatorToken = this.current()
    if (operatorToken.type !== "OPERATOR") {
      throw new ParseError(
        `Expected operator (=, !=, >, <, >=, <=), got "${
          operatorToken.value || operatorToken.type
        }"`,
        operatorToken.position
      )
    }
    const operator = operatorToken.value as ComparisonOperator
    this.advance()

    const valueToken = this.current()
    let value: string | number

    if (valueToken.type === "STRING") {
      value = valueToken.value
    } else if (valueToken.type === "NUMBER") {
      value = parseFloat(valueToken.value)
    } else {
      throw new ParseError(
        `Expected value (string or number), got "${
          valueToken.value || valueToken.type
        }"`,
        valueToken.position
      )
    }
    this.advance()

    return {
      type: "comparison",
      field: fieldToken.value,
      operator,
      value,
    }
  }

  private current(): Token {
    return (
      this.tokens[this.position] || {
        type: "EOF",
        value: "",
        position: this.position,
      }
    )
  }

  private advance(): void {
    if (this.position < this.tokens.length - 1) {
      this.position++
    }
  }
}

class ParseError extends Error {
  position: number

  constructor(message: string, position: number) {
    super(message)
    this.position = position
    this.name = "ParseError"
  }
}
