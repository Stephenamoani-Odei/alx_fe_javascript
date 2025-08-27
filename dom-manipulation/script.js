// quote array objects(local data)
let quotes= [
    {text:"I'm not afraid to take a step", category:"Life"},
    {text:"Why shoud I be afraid to take a step?", category:"question"},
    {text:"Lets take this far", category:"Adventure"},
    {text:"I'm so glad to be yours", category:"Love"}

];

//dom referrals

const quoteContainer=document.getElementById("quote-container");
const categoryFilter=document.getElementById("categoryFilter");
const randomQuoteBtn=document.getElementById("randomQuoteBtn");
const syncBtn=document.getElementById("syncBtn");

// initialising application
function init() {
    // Loading quotes from localstorage when available

    const saveQuotes = localStorage.getItem("quotes");
    if (saveQuotes) {
        quotes =JSON.parse(saveQuotes);
    }
    // Setting up eventEventListerners
    randomQuoteBtn.addEventListener("click", showRandomQuotes);
    syncBtn.addEventListener("click", syncQuotes);
    categoryFilter.addEventListener("change", filterQuotes);


    //creating forms
    createAddForm();

    // initialising display

    populateCategories();
    showRandomQuote();
}

// ✅ Show random quote
function showRandomQuote() {
  if (quotes.length === 0) {
    quoteContainer.textContent = "No quotes available.";
    return;
  }
  
  const selectedCategory = categoryFilter.value;
  const filtered = selectedCategory === "all" 
    ? quotes 
    : quotes.filter(q => q.category === selectedCategory);
  
  if (filtered.length === 0) {
    quoteContainer.textContent = "No quotes in this category.";
    return;
  }
  
  const randomIndex = Math.floor(Math.random() * filtered.length);
  const q = filtered[randomIndex];
  quoteContainer.innerHTML = `<blockquote>${q.text}</blockquote><p>- ${q.category}</p>`;
}

// ✅ Create add quote form
function createAddQuoteForm() {
  const form = document.getElementById("add-quote-form");

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const textInput = document.getElementById("quoteText");
    const categoryInput = document.getElementById("quoteCategory");

    if (textInput.value.trim() === "" || categoryInput.value.trim() === "") {
      notifyUser("Please enter both text and category", "error");
      return;
    }

    // Add new quote
    const newQuote = {
      text: textInput.value.trim(),
      category: categoryInput.value.trim()
    };
    
    quotes.push(newQuote);
    
    // Save to localStorage
    localStorage.setItem("quotes", JSON.stringify(quotes));

    // Update categories
    populateCategories();
    
    // Clear form
    form.reset();
    
    notifyUser("Quote added successfully!", "success");
  });
}

// ✅ Populate categories dropdown dynamically
function populateCategories() {
  const categories = [...new Set(quotes.map(q => q.category))];
  categories.sort();

  categoryFilter.innerHTML = `<option value="all">All Categories</option>`;

  categories.forEach(cat => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    categoryFilter.appendChild(option);
  });

  // Restore last selected category
  const savedCategory = localStorage.getItem("selectedCategory");
  if (savedCategory && categories.includes(savedCategory)) {
    categoryFilter.value = savedCategory;
  }
}

// ✅ Filter quotes based on category
function filterQuotes() {
  // Save selected category
  localStorage.setItem("selectedCategory", categoryFilter.value);
  
  // Just show a random quote from the filtered set
  showRandomQuote();
}

// ✅ Notify user of updates
function notifyUser(message, type = "info") {
  const note = document.createElement("div");
  note.className = "notification";
  note.textContent = message;
  
  // Add type-based styling
  if (type === "error") {
    note.style.background = "#ff6b6b";
    note.style.color = "white";
  } else if (type === "success") {
    note.style.background = "#51cf66";
    note.style.color = "white";
  }
  
  document.body.appendChild(note);
  
  // Auto-remove after 4 seconds
  setTimeout(() => note.remove(), 4000);
}

// ✅ Simulate fetching quotes from server
async function fetchQuotesFromServer() {
  try {
    const response = await fetch("https://jsonplaceholder.typicode.com/posts?_limit=5");
    if (!response.ok) throw new Error("Server response was not OK");
    return await response.json();
  } catch (error) {
    console.error("Fetch error:", error);
    notifyUser("Failed to fetch quotes from server", "error");
    return null;
  }
}

// ✅ Sync local data with server
async function syncQuotes() {
  notifyUser("Syncing with server...", "info");
  
  try {
    const serverData = await fetchQuotesFromServer();
    if (!serverData) return;

    // Convert server posts to quote objects
    const serverQuotes = serverData.map(post => ({
      text: post.title,
      category: "Server"
    }));

    // Conflict resolution - merge without duplicates
    const existingTexts = new Set(quotes.map(q => q.text));
    const newQuotes = serverQuotes.filter(q => !existingTexts.has(q.text));
    
    if (newQuotes.length > 0) {
      quotes = [...quotes, ...newQuotes];
      localStorage.setItem("quotes", JSON.stringify(quotes));
      populateCategories();
      notifyUser(`Added ${newQuotes.length} new quotes from server!`, "success");
    } else {
      notifyUser("No new quotes from server", "info");
    }
  } catch (err) {
    console.error("Sync error:", err);
    notifyUser("Error syncing with server", "error");
  }
}

// Initialize the app when DOM is loaded
document.addEventListener("DOMContentLoaded", init);

// Periodic sync every 30s (optional)
 setInterval(syncQuotes, 30000);
Footer

