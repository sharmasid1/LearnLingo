// === Flashcard Data ===
// Each card has: hindi word, english meaning, and a category
const allCards = [
  // Greetings
  { hindi: "नमस्ते",    english: "hello / namaste",  category: "greetings" },
  { hindi: "अलविदा",   english: "goodbye",           category: "greetings" },
  { hindi: "कृपया",    english: "please",            category: "greetings" },
  { hindi: "धन्यवाद",  english: "thank you",         category: "greetings" },
  { hindi: "हाँ",      english: "yes",               category: "greetings" },
  { hindi: "नहीं",     english: "no",                category: "greetings" },

  // Food & Drink
  { hindi: "पानी",     english: "water",             category: "food" },
  { hindi: "खाना",     english: "food",              category: "food" },
  { hindi: "दूध",      english: "milk",              category: "food" },
  { hindi: "चाय",      english: "tea",               category: "food" },

  // Animals
  { hindi: "कुत्ता",   english: "dog",               category: "animals" },
  { hindi: "बिल्ली",   english: "cat",               category: "animals" },
  { hindi: "पक्षी",    english: "bird",              category: "animals" },

  // Nature
  { hindi: "सूरज",     english: "sun",               category: "nature" },
  { hindi: "चाँद",     english: "moon",              category: "nature" },
  { hindi: "पानी",     english: "water",             category: "nature" },
  { hindi: "आकाश",     english: "sky",               category: "nature" },
  { hindi: "समय",      english: "time",              category: "nature" },
  { hindi: "दिन",      english: "day",               category: "nature" },
  { hindi: "रात",      english: "night",             category: "nature" },

  // Adjectives
  { hindi: "बड़ा",      english: "big",               category: "adjectives" },
  { hindi: "छोटा",     english: "small",             category: "adjectives" },
  { hindi: "अच्छा",    english: "good",              category: "adjectives" },
  { hindi: "बुरा",     english: "bad",               category: "adjectives" },

  // Colors
  { hindi: "लाल",      english: "red",               category: "colors" },
  { hindi: "नीला",     english: "blue",              category: "colors" },
  { hindi: "हरा",      english: "green",             category: "colors" },
  { hindi: "पीला",     english: "yellow",            category: "colors" },

  // Numbers
  { hindi: "एक",       english: "one",               category: "numbers" },
  { hindi: "दो",       english: "two",               category: "numbers" },
  { hindi: "तीन",      english: "three",             category: "numbers" },
  { hindi: "चार",      english: "four",              category: "numbers" },

  // People & Home
  { hindi: "दोस्त",    english: "friend",            category: "people" },
  { hindi: "परिवार",   english: "family",            category: "people" },
  { hindi: "घर",       english: "house / home",      category: "people" },
  { hindi: "किताब",    english: "book",              category: "people" },
];

// === State ===
let deck = [];          // current filtered + possibly shuffled deck
let currentIndex = 0;
let learnedCount = 0;
let isFlipped = false;
let activeCategory = "all";

// === DOM References ===
const flashcard        = document.getElementById("flashcard");
const hindiWord        = document.getElementById("hindi-word");
const englishWord      = document.getElementById("english-word");
const actionButtons    = document.getElementById("action-buttons");
const progressBar      = document.getElementById("progress-bar");
const learnedEl        = document.getElementById("learned-count");
const totalEl          = document.getElementById("total-count");
const currentIdxEl     = document.getElementById("current-index");
const deckSizeEl       = document.getElementById("deck-size");
const completionScreen = document.getElementById("completion-screen");
const finalScoreEl     = document.getElementById("final-score");
const finalTotalEl     = document.getElementById("final-total");
const audioBtn         = document.getElementById("audio-btn");

// === Filter cards by active category ===
function getFilteredCards() {
  if (activeCategory === "all") return [...allCards];
  return allCards.filter(c => c.category === activeCategory);
}

// === Initialize (or re-initialize) the deck ===
function init(cards) {
  deck = [...cards];
  currentIndex = 0;
  learnedCount = 0;
  isFlipped = false;

  totalEl.textContent    = deck.length;
  deckSizeEl.textContent = deck.length;
  learnedEl.textContent  = 0;
  progressBar.style.width = "0%";
  completionScreen.classList.remove("show");

  showCard();
}

// === Show the current card (always face-up) ===
function showCard() {
  const card = deck[currentIndex];

  // Reset flip without animation flash
  flashcard.style.transition = "none";
  flashcard.classList.remove("flipped");
  isFlipped = false;
  actionButtons.classList.remove("visible");

  setTimeout(() => {
    flashcard.style.transition = "";
    hindiWord.textContent    = card.hindi;
    englishWord.textContent  = card.english;
    currentIdxEl.textContent = currentIndex + 1;
  }, 50);
}

// === Flip the card ===
flashcard.addEventListener("click", (e) => {
  // Don't flip if the audio button was clicked
  if (e.target === audioBtn) return;
  if (isFlipped) return;

  isFlipped = true;
  flashcard.classList.add("flipped");
  actionButtons.classList.add("visible");
});

// === Pronunciation via Web Speech API ===
function speakHindi(text) {
  if (!window.speechSynthesis) return;

  // Cancel any ongoing speech first
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "hi-IN";   // Hindi (India)
  utterance.rate = 0.85;      // slightly slower for learners
  utterance.pitch = 1;

  window.speechSynthesis.speak(utterance);
}

audioBtn.addEventListener("click", (e) => {
  e.stopPropagation(); // prevent card flip
  const currentWord = deck[currentIndex]?.hindi;
  if (currentWord) speakHindi(currentWord);
});

// === "Got it!" ===
document.getElementById("btn-gotit").addEventListener("click", () => {
  learnedCount++;
  learnedEl.textContent = learnedCount;
  const pct = (learnedCount / deck.length) * 100;
  progressBar.style.width = pct + "%";
  nextCard();
});

// === "Still Learning" ===
document.getElementById("btn-nope").addEventListener("click", () => {
  nextCard();
});

// === Advance to next card or show completion ===
function nextCard() {
  currentIndex++;
  if (currentIndex >= deck.length) {
    showCompletion();
  } else {
    showCard();
  }
}

// === Completion screen ===
function showCompletion() {
  finalScoreEl.textContent = learnedCount;
  finalTotalEl.textContent = deck.length;
  completionScreen.classList.add("show");
}

// === Shuffle helper (Fisher-Yates) ===
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// === Category Filter Buttons ===
document.getElementById("category-bar").addEventListener("click", (e) => {
  const btn = e.target.closest(".cat-btn");
  if (!btn) return;

  // Update active state
  document.querySelectorAll(".cat-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");

  activeCategory = btn.dataset.category;
  const filtered = getFilteredCards();

  if (filtered.length === 0) return; // safety check
  init(filtered);
});

// === Shuffle button ===
document.getElementById("btn-shuffle").addEventListener("click", () => {
  init(shuffle(getFilteredCards()));
});

// === Restart button ===
document.getElementById("btn-restart").addEventListener("click", () => {
  init(getFilteredCards());
});

// === Play Again (from completion screen) ===
document.getElementById("btn-play-again").addEventListener("click", () => {
  init(shuffle(getFilteredCards()));
});

// === Start ===
init(getFilteredCards());
