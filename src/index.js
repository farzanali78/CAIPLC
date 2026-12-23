import fs from "fs"
import {generateTokens} from "./lexer.js"

const sourceCode = fs.readFileSync("src/example/program.txt","utf8")
generateTokens(sourceCode)

