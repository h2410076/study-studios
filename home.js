const quote = document.getElementById("quote");
const person = document.getElementById("person");
const welcomeText = document.getElementById("welcome-text");

function setUp() {
    welcomeText.textContent = generateGreets();
    let quoteList = generateQuote();
    quote.textContent = `"${quoteList[0]}"`;
    person.textContent = `- ${quoteList[1]}`;
}

setUp();