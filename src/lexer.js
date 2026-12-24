import { keywords, tokenType } from "./tokens.js";
import fs from "fs";

const integerPattern = /^[0-9]+$/;
const floatPattern = /^[0-9]+\.[0-9]+$/;
const identifierPattern = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
const stringPattern = /^"[^"\r\n]*"$/;
const newlinePattern = /^\n$/;

function generateTokens(sourceCode) {
  let tokens = [];
  let errors = [];
  let str = "";
  let tokensObj = {};
  let line = 1;
  let column = 1;
  let strtColumn = 1;
  for (let i = 0; i < sourceCode.length; i++) {
    if (sourceCode[i] === " " || sourceCode[i] === "\r" || !sourceCode[i]) {
      if (str.length > 0) {
        console.log(str);
        tokensObj = {
          lexeme: str,
          type: classifyLexemeType(str),
          line: line,
          column: strtColumn,
        };
        tokens.push(tokensObj);
        str = "";
      }
      column++;
    }
    //for passing string
    else if (sourceCode[i] === `"`) {
      if (str.length > 0) {
        tokensObj = {
          lexeme: str,
          type: classifyLexemeType(str),
          line: line,
          column: strtColumn,
        };
        tokens.push(tokensObj);
        str = "";
      }

      strtColumn = column;
      str += sourceCode[i];
      i++;
      column++;

      while (
        sourceCode[i] !== `"` &&
        i < sourceCode.length &&
        sourceCode[i] !== "\n" &&
        sourceCode[i] !== "\r"
      ) {
        str += sourceCode[i];
        column++;
        i++;
      }
      if (sourceCode[i] === `"`) {
        str += sourceCode[i];
        column++;
        tokensObj = {
          lexeme: str,
          type: classifyLexemeType(str),
          line: line,
          column: strtColumn,
        };
        tokens.push(tokensObj);
        str = "";
      } else {
        tokensObj = {
          lexeme: str,
          type: "UNCLASSIFIED",
          line: line,
          column: strtColumn,
        };
        tokens.push(tokensObj);
        str = "";
      }
    }
    //for passing left paranthesis
    else if (sourceCode[i] === "(") {
      if (str.length > 0) {
        tokensObj = {
          lexeme: str,
          type: classifyLexemeType(str),
          line: line,
          column: strtColumn,
        };

        tokens.push(tokensObj);
        str = "";
      }

      str += sourceCode[i];

      tokensObj = {
        lexeme: str,
        type: classifyLexemeType(str),
        line: line,
        column: column,
      };
      tokens.push(tokensObj);
      str = "";
      column++;
      strtColumn = column;
    }
    //for passing right paranthesis
    else if (sourceCode[i] === ")") {
      if (str.length > 0) {
        tokensObj = {
          lexeme: str,
          type: classifyLexemeType(str),
          line: line,
          column: strtColumn,
        };
        tokens.push(tokensObj);
        str = "";
      }

      strtColumn = column;

      tokensObj = {
        lexeme: str,
        type: classifyLexemeType(str),
        line: line,
        column: strtColumn,
      };
      tokens.push(tokensObj);
      str = "";
      column++;
      strtColumn = column;
    }
    //for reading comments
    else if (sourceCode[i] === "/" && sourceCode[i + 1] === "/") {
      if (str.length > 0) {
        tokensObj = {
          lexeme: str,
          type: classifyLexemeType(str),
          line: line,
          column: strtColumn,
        };

        tokens.push(tokensObj);
        str = "";
      }
      while (sourceCode[i] !== "\n" && i < sourceCode.length) {
        i++;
        column++;
      }
    }
    //for passing newline
    else if (sourceCode[i] === "\n") {
      if (str.length > 0) {
        tokensObj = {
          lexeme: str,
          type: classifyLexemeType(str),
          line: line,
          columnz: strtColumn,
        };

        tokens.push(tokensObj);
        str = "";
      }

      str = sourceCode[i];
      tokensObj = {
        lexeme: str,
        type: tokenType.NEWLINE,
        line: line,
        column: column,
      };
      tokens.push(tokensObj);
      str = "";
      line++;
      column = 1;

      //for passing tab
    } else if (sourceCode[i] === "\t") {
      column++;
    } else {
      if (str.length === 0) strtColumn = column;
      str += sourceCode[i];
      column++;
    }
  }
  //for EOF
  if (str.length > 0) {
    tokensObj = {
      lexeme: str,
      type: classifyLexemeType(str),
      line: line,
      column: strtColumn,
    };

    tokens.push(tokensObj);
    str = "";
  }
  tokensObj = {
    lexeme: "",
    type: tokenType.EOF,
  };
  tokens.push(tokensObj);
  str = "";

  // error handling
  for (const token of tokens) {
    if (token.type === "UNCLASSIFIED") {
      let errorObj = {
        lexeme: token.lexeme,
        message: classifyErrorType(token.lexeme),
        line: token.line,
        column: token.column,
      };
      errors.push(errorObj);
    }
  }

  if (errors.length > 0) {
    for (const error of errors) {
      console.log(
        `Lexical Error at line ${error.line}, column ${error.column}: ${error.message} '${error.lexeme}'`,
      );
    }
    console.error(`Compilation failed: ${errors.length} lexical error(s).`);
  } else {
    console.log(tokens);
  }
}

const classifyLexemeType = (str) => {
  const lowerCaseStr = str.toLowerCase();

  if (Object.hasOwn(keywords, lowerCaseStr)) {
    return keywords[lowerCaseStr];
  } else if (integerPattern.test(str)) {
    return tokenType.INTEGER;
  } else if (floatPattern.test(str)) {
    return tokenType.FLOAT;
  } else if (identifierPattern.test(str)) {
    return tokenType.IDENTIFIER;
  } else if (stringPattern.test(str)) {
    return tokenType.STRING;
  } else if (newlinePattern.test(str)) {
    return tokenType.NEWLINE;
  } else {
    return "UNCLASSIFIED";
  }
};

const classifyErrorType = (lexeme) => {
  if (lexeme.startsWith('"')) {
    return "Unterminated string literal";
  } else if (/^[0-9.]+$/.test(lexeme) && /[0-9]/.test(lexeme)) {
    return "Invalid numeric literal";
  } else if (/^[0-9]+[a-zA-Z_][a-zA-Z0-9_]*$/.test(lexeme)) {
    return "Invalid identifier";
  } else {
    return "Invalid lexeme";
  }
};

export { generateTokens };
