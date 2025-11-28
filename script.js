class ScientificCalculator {
    constructor() {
        // --- Properties ---
        this.inputBox = document.getElementById("inputBox");
        this.historyList = document.getElementById("historyList");
        this.clearHistoryBtn = document.getElementById("clearHistory");
        this.degBtn = document.getElementById("degBtn");
        this.buttons = document.querySelectorAll("button");
        
        this.expression = "";       
        this.isDegreeMode = false;  
        this.PI = Math.PI;

        // --- Initialize ---
        this.initEventListeners();
    }

    // --- Core Methods ---

    initEventListeners() {
        // Button Clicks
        this.buttons.forEach(button => {
            button.addEventListener("click", (e) => {
                if(e.target.id === "clearHistory" || e.target.parentElement.id === "historyList") return;
                this.handleInput(e.target.innerHTML);
            });
        });

        // Keyboard Support
        document.addEventListener('keydown', (event) => this.handleKeyboardInput(event));

        // Toggle Buttons
        this.degBtn.addEventListener('click', (e) => this.toggleDegreeMode(e));
        this.clearHistoryBtn.addEventListener("click", () => this.clearHistory());
    }

    toggleDegreeMode(e) {
        this.isDegreeMode = !this.isDegreeMode;
        e.target.classList.toggle('active', this.isDegreeMode);
        e.target.innerHTML = this.isDegreeMode ? "DEG" : "RAD";
    }

    factorial(n) {
        n = parseInt(n);
        if (n < 0 || !Number.isInteger(n)) return NaN;
        if (n === 0) return 1;
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }

    toRadians(degrees) {
        return degrees * (this.PI / 180);
    }

    addToHistory(expr, result) {
        if (expr === "") return;
        const div = document.createElement("div");
        div.className = "history-item";
        div.innerHTML = `
            <div class="history-expression">${expr} =</div>
            <div class="history-result">${result}</div>
        `;
        this.historyList.insertBefore(div, this.historyList.firstChild);
    }

    clearHistory() {
        this.historyList.innerHTML = "";
    }

    calculate() {
        try {
            let originalExpression = this.expression;
            
            let calcString = this.expression
                .replace(/√/g, 'Math.sqrt(')
                .replace(/log/g, 'Math.log10(')
                .replace(/ln/g, 'Math.log(')
                .replace(/x!/g, 'this.factorial(') 
                .replace(/1\/x/g, '1/')
                .replace(/\^/g, '**');

            // Trig Handling
            ['sin', 'cos', 'tan'].forEach(func => {
                if (calcString.includes(func + '(')) {
                    calcString = calcString.replace(new RegExp(`${func}\\(([^)]+)\\)`, 'g'), (match, value) => {
                        if (isNaN(parseFloat(value))) {
                            return `Math.${func}(${value})`;
                        }
                        return this.isDegreeMode ? `Math.${func}(this.toRadians(${value}))` : `Math.${func}(${value})`;
                    });
                }
            });

            const openCount = (calcString.match(/\(/g) || []).length;
            const closeCount = (calcString.match(/\)/g) || []).length;
            if (openCount > closeCount) {
                calcString += ')'.repeat(openCount - closeCount);
            }

            let result = eval(calcString);

            if (result % 1 !== 0) {
                result = result.toFixed(5);
            }

            this.addToHistory(originalExpression, result);
            this.updateDisplay(result.toString(), true); // Reset flag true after calculation

        } catch (error) {
            this.updateDisplay("Error", true);
        }
    }

    handleInput(value) {
        if (value == "=") {
            this.calculate();
        } 
        else if (value == "AC") {
            this.updateDisplay("0", true); 
        } 
        else if (value == "DEL") {
            this.expression = this.expression.slice(0, -1);
            this.updateDisplay(this.expression === "" ? "0" : this.expression, false, true);
        } 
        else if (value === "π") {
            this.expression += this.PI.toFixed(5);
            this.updateDisplay(this.expression);
        } 
        else if (value === "e") {
            this.expression += Math.E.toFixed(5);
            this.updateDisplay(this.expression);
        }
        else if (["sin", "cos", "tan", "log", "ln", "√", "x!"].includes(value)) {
            this.expression += value + "(";
            this.updateDisplay(this.expression);
        }
        else if (["^", "(", ")", "1/x"].includes(value)) {
            this.expression += value;
            this.updateDisplay(this.expression);
        }
        else if (value === "DEG" || value === "RAD") {
            // Handled separately
        }
        else {
            if (this.expression === "" || (this.inputBox.value === "0" && this.expression === "")) {
                 if(!isNaN(parseFloat(value))) {
                    this.expression = value;
                 } else {
                    this.expression += value;
                 }
            } else {
                this.expression += value;
            }
            this.updateDisplay(this.expression);
        }
    }

    handleKeyboardInput(event) {
        const key = event.key;
        if (!isNaN(key) || key === '.') this.handleInput(key);
        else if (['+', '-', '*', '/', '%', '(', ')'].includes(key)) this.handleInput(key);
        else if (key === 'Enter') { event.preventDefault(); this.handleInput('='); }
        else if (key === 'Backspace') this.handleInput('DEL');
        else if (key === 'Escape') this.handleInput('AC');
    }

    updateDisplay(value, reset = false, isDel = false) {
        // Logic to handle state
        if (reset) {
            this.expression = value === "Error" ? "" : value;
            if(this.expression === "0") this.expression = ""; 
        }
        
        // Update DOM
        this.inputBox.value = value;
        
        // Sync expression if needed (for DEL cases mostly)
        if(isDel) {
             // Expression is already updated in handleInput
        }

        // --- REAL CALCULATOR SCROLLING EFFECT ---
        // Automatically scroll to the right end when typing
        setTimeout(() => {
            this.inputBox.scrollLeft = this.inputBox.scrollWidth;
        }, 0);
    }
}

// Start Calculator
const myCalculator = new ScientificCalculator();