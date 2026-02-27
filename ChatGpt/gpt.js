import { GoogleGenAI } from "@google/genai";
import promptSync from "prompt-sync";

// const weatherAPI = "";
const ai = new GoogleGenAI({
  // apiKey:""
});

const prompt = promptSync();

// === TOOL FUNCTIONS ===
function sum({ n1, n2 }) {
  return n1 + n2;
}

async function currentWeather({ city }) {
  console.log("my tool is called")
  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${city},PK&units=metric&appid=${weatherAPI}`
  );
  const jsonResult = await response.json();
  return jsonResult.main.temp;
}

// === FUNCTION DECLARATIONS ===
const sumDeclaration = {
  name: "sum",
  description: "Calculates the sum of two numbers and returns the total.",
  parameters: {
    type: "OBJECT",
    properties: {
      n1: { type: "NUMBER", description: "The first number." },
      n2: { type: "NUMBER", description: "The second number." },
    },
    required: ["n1", "n2"],
  },
};

const currentWeatherDeclaration = {
  name: "currentWeather",
  description:
    "Fetches the current temperature (°C) for a given city in Pakistan.",
  parameters: {
    type: "OBJECT",
    properties: {
      city: {
        type: "STRING",
        description: "The name of the city in Pakistan.",
      },
    },
    required: ["city"],
  },
};

// === AVAILABLE TOOLS ===
const availableTools = { sum, currentWeather };

let history=[]
async function runAgent(userProblem){

  history.push({
    role:"user",
    parts:[{text:userProblem}]
  });

  while(true){
    const response=await ai.models.generateContent({
      model:"gemini-2.0-flash",
      contents:history,
      config:{
        // systemInstruction:`
        //   you are Wahabgpt and you will only answer the questions that related to tools which i have give
        //   you .
        //   you can use these tools
        //   sum,
        //   currentWeather
        // `,
        tools:[{
          functionDeclarations:[sumDeclaration,currentWeatherDeclaration]
        }]
      }
    });

    if(response.functionCalls && response.functionCalls.length>0){
      
      const {name,args}=response.functionCalls[0];

      console.log("calling tool",name,args)

      let result= await availableTools[name](args)
      const functionResponsePart={
        name:name,
        response:{
          result:result,
        }
      }
      // model response
      history.push({
        role:"model",
        parts:[{
          functionCall:response.functionCalls[0],
        }]
      })

      //tool response
      history.push({
        role:'user',
        parts:[
          {
            functionResponse:functionResponsePart,
          }
        ]
      })
      console.log("responce is pushed")

    }
    else{
      history.push({
        role:'model',
        parts:[{text:response.text}]
      })
      console.log(response.text);
      break;
    }
  }
} 

async function main(){
  let userPrompt=prompt("Enter Prompt : ");
  await runAgent(userPrompt);
  main()
}

main()