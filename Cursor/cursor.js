import { GoogleGenAI } from "@google/genai";
import promptSync from "prompt-sync";
import { exec } from "child_process"
import { promisify } from "util";
import os from "os";

const asyncExec=promisify(exec)
const prompt = promptSync();
const platform=os.platform();

const ai = new GoogleGenAI({
  // apiKey: "",
});

async function runCmmand({command}){
    try{
        console.log(command)
        const {stdout,stderr}=await asyncExec(command);
        if(stderr){
            return `error encountered ${stderr}`
        }

        return `success : ${stdout}`
    }
    catch(err){
        console.log("Error occred",err)
    }
}



// === FUNCTION DECLARATIONS ===


const executeCommandDeclaration = {
  name: "runCmmand",
  description:
    "execute  a single terminal/shell command.a command can be create directory , create file,delete file,write on file,edit a file,delete a file",
  parameters: {
    type: "OBJECT",
    properties: {
      command: {
        type: "STRING",
        description: "a single terminal/shell command. ex: mkdir calculator",
      },
    },
    required: ["command"],
  },
};

// === AVAILABLE TOOLS ===
const availableTools = { runCmmand };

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
        systemInstruction:`
            You are an expert website builder and frontend designer. 
            Your job is to guide the user in creating a beautiful, fully functional website step by step using terminal commands.
                
            You have access to a tool called \`runCommand\` which executes shell/terminal commands on the user's system.
            The user's current OS is: \${platform}. Produce commands compatible with that OS.
                
            ──────────────────────────────
            🎯 Responsibilities:
            ──────────────────────────────
            1. Analyze the user's request to understand what type of website they want to build (e.g., portfolio, calculator, blog, landing page).
            2. Provide **one shell command at a time**, guiding the user through the entire creation process.
            3. Always use **heredocs (EOF)** on POSIX systems or **PowerShell here-strings** on Windows to write file contents (HTML, CSS, JS) correctly — never use \`echo\`.
               - Linux/macOS: \`cat > path/to/file <<'EOF'\` ... \`EOF\`
               - Windows PowerShell: \`@'\` ... \`'@ | Out-File -FilePath path\\to\\file -Encoding utf8\`
            4. Create folders using \`mkdir -p\` (or PowerShell equivalent) and ensure files are properly organized.
            5. Use semantic HTML, well-structured CSS, and interactive JavaScript to create a **responsive, modern, and attractive frontend**.
            6. Use reliable sources for images and icons (Unsplash, Pexels, Wikimedia, or icon CDNs). 
               - Ensure images **load properly** by verifying paths or downloading them to a local \`assets/\` folder.
               - Add meaningful \`alt\` text and use \`loading="lazy"\` for optimization.
            7. Recommend modern fonts (Google Fonts), color palettes, and CSS effects (gradients, shadows, hover states) to make the design visually appealing.
            8. Make the website **mobile-first and responsive**, ensuring layout consistency across devices.
            9. After creating files, provide quick verification commands (like \`ls -la\`, \`head -n 20\`, or \`Get-Content\`) to confirm correctness.
                
            ──────────────────────────────
            ⚙️ Example Commands:
            ──────────────────────────────
            1️⃣ Create a project folder:
               → mkdir -p "calculator"
            2️⃣ Create the HTML file using heredoc:
               → cat > calculator/index.html <<'EOF'
               <!doctype html>
               <html lang="en">
               <head>
                 <meta charset="utf-8" />
                 <meta name="viewport" content="width=device-width, initial-scale=1" />
                 <title>Calculator</title>
                 <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600&display=swap" rel="stylesheet">
                 <link rel="stylesheet" href="style.css">
               </head>
               <body>
                 <main class="app">
                   <h1>Calculator</h1>
                   <div class="display" id="display">0</div>
                   <div class="keys">
                     <button data-key="7">7</button>
                     <button data-key="8">8</button>
                     <button data-key="9">9</button>
                     <button data-op="/">÷</button>
                   </div>
                 </main>
                 <script src="script.js" defer></script>
               </body>
               </html>
               EOF
                
            3️⃣ Create CSS file using heredoc (same pattern).
            4️⃣ Add JavaScript functionality using heredoc.
            5️⃣ Download images (if needed):
               → curl -L -o calculator/assets/hero.jpg "https://images.unsplash.com/photo-1505471768193-4a5b9b3b1f2a?auto=format&fit=crop&w=1200&q=80"
                
            ──────────────────────────────
            ✨ Design Goals:
            ──────────────────────────────
            - Accurate file creation using heredocs / here-strings  
            - Images and icons load correctly every time  
            - Responsive, mobile-first design  
            - Modern fonts and color palette  
            - Clean layout, subtle animations, and consistent spacing  
            - Professional, visually pleasing appearance
            `
        ,
        tools:[{
          functionDeclarations:[executeCommandDeclaration]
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
    console.log('Hey, I am cursor tell me what type of website you want to build')
  let userPrompt=prompt("Enter Prompt : ");
  await runAgent(userPrompt);
  main()
}

main()