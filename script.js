let tempCount = 1;
let labelCount = 1;

function newTemp() {
    return "t" + tempCount++;
}

function newLabel() {
    return "L" + labelCount++;
}

// ----------- Expression to TAC -----------
function generateExpressionTAC(expr, tac) {
    let postfix = infixToPostfix(expr);
    let stack = [];

    for (let ch of postfix) {
        if (/[a-zA-Z0-9]/.test(ch)) {
            stack.push(ch);
        } else {
            let b = stack.pop();
            let a = stack.pop();
            let t = newTemp();
            tac.push(`${t} = ${a} ${ch} ${b}`);
            stack.push(t);
        }
    }

    return stack.pop();
}

// ----------- IF Statement -----------
function handleIf(statement, tac) {
    // Example: if(a<b){c=a+b}else{c=a-b}
    let condition = statement.match(/if\((.*?)\)/)[1];
    let trueBlock = statement.match(/{(.*?)}else/)[1];
    let falseBlock = statement.match(/else{(.*?)}/)[1];

    let L1 = newLabel();
    let L2 = newLabel();

    tac.push(`IF ${condition} GOTO ${L1}`);
    handleAssignment(falseBlock, tac);
    tac.push(`GOTO ${L2}`);
    tac.push(`${L1}:`);
    handleAssignment(trueBlock, tac);
    tac.push(`${L2}:`);
}

// ----------- WHILE Loop -----------
function handleWhile(statement, tac) {
    // Example: while(a<b){a=a+1}
    let condition = statement.match(/while\((.*?)\)/)[1];
    let body = statement.match(/{(.*?)}/)[1];

    let L1 = newLabel();
    let L2 = newLabel();

    tac.push(`${L1}:`);
    tac.push(`IF NOT ${condition} GOTO ${L2}`);
    handleAssignment(body, tac);
    tac.push(`GOTO ${L1}`);
    tac.push(`${L2}:`);
}

// ----------- Assignment -----------
function handleAssignment(stmt, tac) {
    // Example: a=b+c
    let [lhs, rhs] = stmt.split("=");
    let result = generateExpressionTAC(rhs, tac);
    tac.push(`${lhs} = ${result}`);
}

// ----------- MAIN GENERATE FUNCTION -----------
function generate() {
    let input = document.getElementById("expression").value.replace(/\s+/g, '');

    if (!input) {
        alert("Enter code");
        return;
    }

    tempCount = 1;
    labelCount = 1;

    let tac = [];

    try {
        if (input.startsWith("if")) {
            handleIf(input, tac);
        }
        else if (input.startsWith("while")) {
            handleWhile(input, tac);
        }
        else {
            handleAssignment(input, tac);
        }

        document.getElementById("tac").innerText = tac.join("\n");
        generateTargetCode(tac);

    } catch (e) {
        alert("Invalid syntax!");
    }
}

// ----------- TARGET CODE -----------
function generateTargetCode(tac) {

    let target = [];

    tac.forEach(line => {

        if (line.includes(":")) {
            target.push(line);
            return;
        }

        if (line.startsWith("IF")) {
            target.push(`CMP ${line.split(" ")[1]}`);
            target.push(`JMP ${line.split(" ")[3]}`);
            return;
        }

        if (line.startsWith("GOTO")) {
            target.push(`JMP ${line.split(" ")[1]}`);
            return;
        }

        let parts = line.split(" ");

        if (parts.length === 5) {
            let temp = parts[0];
            let op1 = parts[2];
            let operator = parts[3];
            let op2 = parts[4];

            target.push(`MOV R0, ${op1}`);

            if (operator == '+') target.push(`ADD R0, ${op2}`);
            else if (operator == '-') target.push(`SUB R0, ${op2}`);
            else if (operator == '*') target.push(`MUL R0, ${op2}`);
            else if (operator == '/') target.push(`DIV R0, ${op2}`);

            target.push(`MOV ${temp}, R0`);
        }

        else if (parts.length === 3) {
            target.push(`MOV ${parts[0]}, ${parts[2]}`);
        }

    });

    document.getElementById("target").innerText = target.join("\n");
}

// ----------- INFIX TO POSTFIX -----------
function precedence(op) {
    if (op == '+' || op == '-') return 1;
    if (op == '*' || op == '/') return 2;
    return 0;
}

function infixToPostfix(expr) {
    let stack = [];
    let output = "";

    for (let ch of expr) {

        if (/[a-zA-Z0-9]/.test(ch)) {
            output += ch;
        }
        else if (ch == '(') {
            stack.push(ch);
        }
        else if (ch == ')') {
            while (stack.length && stack[stack.length - 1] != '(') {
                output += stack.pop();
            }
            stack.pop();
        }
        else {
            while (stack.length &&
                precedence(stack[stack.length - 1]) >= precedence(ch)) {
                output += stack.pop();
            }
            stack.push(ch);
        }
    }

    while (stack.length) {
        output += stack.pop();
    }

    return output;
}

function clearOutput() {
    document.getElementById("expression").value = "";
    document.getElementById("tac").textContent = "";
    document.getElementById("target").textContent = "";
}