import { type } from "os";
import {keywords, tokenType} from "./tokens.js"
import fs from "fs"

const integerPattern = /^[0-9]+$/;
const floatPattern = /^[0-9]+\.[0-9]+$/;
const identifierPattern = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
const stringPattern = /^"[^"\r\n]*"$/;

 function generateTokens (sourceCode){
    let tokens = []
    let str = ""
    let tokensObj = {}
    for (let i = 0; i < sourceCode.length; i++){
        if (
            sourceCode[i] === " " ||
            sourceCode[i] === "\t" ||
            sourceCode[i] === "\r" ||
            sourceCode[i] === "\n" || 
            !sourceCode[i]    
        )
        {
         if (str.length > 0){
            
         tokensObj = {
            lexeme: str,
            type: classifyLexemeType(str)
         }
        tokens.push(tokensObj);
        str = "";
         }
        }

        else if(sourceCode[i] === `"`){
            str += sourceCode[i]
            i++

            while
            (sourceCode[i] !==`"` &&
             i < sourceCode.length &&
             i !== "\t" &&
             i !== "\r" 
            ){
                str += sourceCode[i]
                i++
            }
            if(sourceCode[i]===`"`){
                str += sourceCode[i]
            }else{
                tokensObj = {
                    lexeme: str,
                    type: "UNCLASSIFIED"
                }
            }
            tokensObj = {
                lexeme: str,
                type: classifyLexemeType(str)
            }
            tokens.push(tokensObj)
            str = ""
        }

        else if(sourceCode[i]==="("){
           
             
            if (str.length > 0){
                tokensObj = {
                lexeme: str,
                type: classifyLexemeType(str)
            }
            tokens.push(tokensObj)
            str = ""
            }
             str = sourceCode[i]
             tokensObj = {
                lexeme: str,
                type: classifyLexemeType(str)
            }
            tokens.push(tokensObj)
            str = ""

        }

        else if(sourceCode[i]===")"){
           
             
            if (str.length > 0){
                tokensObj = {
                lexeme: str,
                type: classifyLexemeType(str)
            }
            tokens.push(tokensObj)
            str = ""
            }
             str = sourceCode[i]
             tokensObj = {
                lexeme: str,
                type: classifyLexemeType(str)
            }
            tokens.push(tokensObj)
            str = ""

        }
        
        else if (sourceCode[i] ==="/" && sourceCode[i+1] === "/"){
            if(str.length > 0){
                tokensObj = {
                lexeme: str,
                type: classifyLexemeType(str)
                }

                tokens.push(tokensObj)
                str = ""
            }
            while (sourceCode[i] !== "\n" && i < sourceCode.length){
                  
                  i++
            }
        }
        
        

        else{
            str += sourceCode[i]
            continue
        }

        
    }
    console.log(tokens)
}

const classifyLexemeType = (str) =>{
    const lowerCaseStr = str.toLowerCase()

    if (Object.hasOwn(keywords,lowerCaseStr)){
        return keywords[lowerCaseStr]
    }else if(integerPattern.test(str)){
        return tokenType.INTEGER
    }else if(floatPattern.test(str)){
        return tokenType.FLOAT
    }else if(identifierPattern.test(str)){
        return tokenType.IDENTIFIER
    }else if (stringPattern.test(str)){
    return tokenType.STRING
    }else{
        return "UNCLASSIFIED"
    }
}

export  {generateTokens}