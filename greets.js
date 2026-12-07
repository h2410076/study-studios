const greetings = [
  "Hello!",
  "Hi!",
  "Hey!",
  "Welcome!",
  "Greetings!",
  "Hey there!",
  "Hi there!",
  "Hello there!",
  "How's it going?",
  "What's up?",
  "Nice to meet you!",
  "Pleased to meet you!",
  "Good to see you!",
  "Great to see you!",
  "It's lovely to meet you!",
  "A warm welcome!",
  "Welcome aboard!",
  "Glad you're here!",
  "Happy to have you here!",
  "Lovely to see you!",
  "It's great to have you here!",
  "A big hello to you!",
  "Hello and welcome!",
  "So glad you're here!",
  "Yo, hi!",
  "Salutations!"
];

function generateGreets() {
    return greetings[Math.floor(Math.random() * greetings.length)];
}