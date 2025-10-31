// Auto Text Extractor - CLEAN VERSION
// Only captures on scroll, no automatic capture

let isEnabled = true;
let capturedTextArray = [];
let seenTexts = new Set();
let scrollTimeout = null;

console.log('[Auto Text Extractor] 🚀 Ready - Scroll to capture!');

// Check if extension is valid
function isValid() {
  try {
    return chrome.runtime && chrome.runtime.id;
  } catch (e) {
    return false;
  }
}

// Initialize
if (isValid()) {
  chrome.storage.local.get(['isEnabled'], (result) => {
    isEnabled = result.isEnabled !== false;
  });
}

// Listen to messages
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (!isValid()) {
    sendResponse({success: false, error: 'Reload page'});
    return false;
  }
  
  if (request.action === 'toggleExtraction') {
    isEnabled = request.enabled;
    sendResponse({success: true});
  } else if (request.action === 'clearText') {
    capturedTextArray = [];
    seenTexts.clear();
    if (isValid()) chrome.storage.local.set({ capturedText: [] });
    sendResponse({success: true});
  }
  
  return false;
});

// Should ignore this text?
function shouldIgnore(text) {
  const lower = text.toLowerCase();
  
  // UI elements
  const ui = ['terms of service', 'privacy policy', 'cookie', 'trending', 'notifications', 
               'home', 'explore', 'messages', 'profile', 'settings', 'see new', 'show more',
               'view keyboard', 'post your reply', '© 20', 'all rights'];
  
  for (const word of ui) {
    if (lower.includes(word)) return true;
  }
  
  // Too short
  if (text.length < 30) return true;
  
  // No spaces (single word)
  if (!text.includes(' ')) return true;
  
  // Less than 3 words
  if (text.split(/\s+/).length < 3) return true;
  
  // All caps (buttons)
  if (text === text.toUpperCase() && text.length < 100) return true;
  
  // Numbers only
  if (/^\d+[KkMm]?\s*(posts?|views?)?$/i.test(text)) return true;
  
  // Contains code
  if (/<|>|{|}|\[|\]|function\(/.test(text)) return true;
  
  return false;
}

// Is this real text?
function isRealText(text) {
  if (text.length < 30) return false;
  
  const words = text.split(/\s+/);
  if (words.length < 5) return false;
  
  // Has vowels (works for all languages)
  if (!/[aeiouAEIOUàâäéèêëïîôöùûüÿçæœ]/.test(text)) return false;
  
  // At least 60% letters (relaxed for international text)
  const letters = (text.match(/[a-zA-ZÀ-ÿ]/g) || []).length;
  if (letters / text.length < 0.6) return false;
  
  return true;
}

// Capture viewport text in order
function captureViewport() {
  const top = window.scrollY;
  const bottom = top + window.innerHeight;
  
  console.log(`[Auto Text Extractor] 📺 Viewport: ${top}-${bottom}px`);
  
  // Get paragraphs and headers (more permissive)
  const elements = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, li, blockquote, article');
  
  const items = [];
  
  elements.forEach(el => {
    const rect = el.getBoundingClientRect();
    const elTop = rect.top + top;
    const elBottom = elTop + rect.height;
    
    // In viewport?
    if (elBottom >= top && elTop <= bottom) {
      const text = (el.innerText || el.textContent || '').trim();
      
      // Filters
      if (text.length < 30 || text.length > 2000) return;
      if (shouldIgnore(text)) return;
      if (!isRealText(text)) return;
      
      items.push({ text, top: elTop });
    }
  });
  
  // Sort top to bottom
  items.sort((a, b) => a.top - b.top);
  
  // Add if not duplicate
  let added = 0;
  items.forEach(item => {
    const norm = item.text.toLowerCase().trim().replace(/\s+/g, ' ');
    
    let exists = false;
    for (const seen of seenTexts) {
      if (seen === norm || seen.includes(norm) || norm.includes(seen)) {
        exists = true;
        break;
      }
    }
    
    if (!exists) {
      seenTexts.add(norm);
      capturedTextArray.push(item.text);
      added++;
    }
  });
  
  console.log(`[Auto Text Extractor] ✅ Added ${added} texts (total: ${capturedTextArray.length})`);
  
  // Save
  if (isValid() && added > 0) {
    const final = [];
    const seenFinal = new Set();
    
    for (const text of capturedTextArray) {
      const norm = text.toLowerCase().trim().replace(/\s+/g, ' ');
      
      if (norm.length < 30) continue;
      if (shouldIgnore(text)) continue;
      
      let dup = false;
      for (const s of seenFinal) {
        if (s === norm || s.includes(norm) || norm.includes(s)) {
          dup = true;
          break;
        }
      }
      
      if (!dup) {
        seenFinal.add(norm);
        final.push(text);
      }
    }
    
    console.log(`[Auto Text Extractor] 💾 Saved ${final.length} texts`);
    
    chrome.storage.local.set({
      capturedText: final,
      lastUpdate: new Date().toISOString(),
      url: window.location.href
    });
  }
}

// Handle scroll
function onScroll() {
  if (!isEnabled || !isValid()) return;
  
  if (scrollTimeout) clearTimeout(scrollTimeout);
  
  scrollTimeout = setTimeout(() => {
    captureViewport();
  }, 500);
}

// Listen to scroll
window.addEventListener('scroll', onScroll, { passive: true });

console.log('[Auto Text Extractor] 📜 Extension ready. Start scrolling!');

