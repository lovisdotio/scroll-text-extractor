// Popup script for Auto Text Extractor

document.addEventListener('DOMContentLoaded', function() {
  const toggleExtraction = document.getElementById('toggleExtraction');
  const statusText = document.getElementById('statusText');
  const textCount = document.getElementById('textCount');
  const lastUpdate = document.getElementById('lastUpdate');
  const textArea = document.getElementById('textArea');
  const downloadBtn = document.getElementById('downloadBtn');
  const copyBtn = document.getElementById('copyBtn');
  const clearBtn = document.getElementById('clearBtn');

  let capturedTexts = [];
  
  // Click on textarea selects all
  textArea.addEventListener('click', function() {
    this.select();
  });

  // Load current state
  function loadState() {
    chrome.storage.local.get(['capturedText', 'lastUpdate', 'url', 'isEnabled'], function(result) {
      // Update toggle state
      const isEnabled = result.isEnabled !== false;
      toggleExtraction.checked = isEnabled;
      updateStatusText(isEnabled);

      // Update captured text and remove duplicates
      capturedTexts = result.capturedText || [];
      
      // Count truly unique texts (normalized)
      const seen = new Set();
      let uniqueCount = 0;
      for (const text of capturedTexts) {
        const normalized = text.toLowerCase().trim().replace(/\s+/g, ' ');
        if (!seen.has(normalized) && normalized.length > 0) {
          seen.add(normalized);
          uniqueCount++;
        }
      }
      
      textCount.textContent = uniqueCount;

      // Update last update time
      if (result.lastUpdate) {
        const date = new Date(result.lastUpdate);
        const now = new Date();
        const diffSeconds = Math.floor((now - date) / 1000);
        
        if (diffSeconds < 60) {
          lastUpdate.textContent = 'Just now';
        } else if (diffSeconds < 3600) {
          lastUpdate.textContent = `${Math.floor(diffSeconds / 60)}m ago`;
        } else {
          lastUpdate.textContent = date.toLocaleTimeString();
        }
      } else {
        lastUpdate.textContent = 'Never';
      }

      // Update preview
      updatePreview();
    });
  }

  // Update status text
  function updateStatusText(isEnabled) {
    if (isEnabled) {
      statusText.textContent = 'Active';
      statusText.className = 'status-text active';
    } else {
      statusText.textContent = 'Inactive';
      statusText.className = 'status-text inactive';
    }
  }

  // GLOBAL CLEANUP - Final pass before display
  function globalFinalCleanup(texts) {
    const finalTexts = [];
    const seen = new Set();
    
    for (const text of texts) {
      const normalized = text.toLowerCase().trim().replace(/\s+/g, ' ');
      
      // Skip if too short
      if (normalized.length < 30) continue;
      
      // Check for duplicates and substrings (strict)
      let isDuplicate = false;
      for (const existing of seen) {
        // Exact match or substring
        if (existing === normalized || existing.includes(normalized) || normalized.includes(existing)) {
          isDuplicate = true;
          break;
        }
      }
      
      if (!isDuplicate) {
        seen.add(normalized);
        finalTexts.push(text);
      }
    }
    
    return finalTexts;
  }
  
  // Update textarea display
  function updatePreview() {
    if (capturedTexts.length === 0) {
      textArea.value = '';
      textArea.placeholder = 'Scroll on the page to capture text...';
      return;
    }

    // Apply GLOBAL CLEANUP
    const cleanedTexts = globalFinalCleanup(capturedTexts);
    
    // Display ALL text in textarea (in visual order)
    textArea.value = cleanedTexts.join('\n\n');
    textArea.placeholder = '';
  }

  // Escape HTML to prevent XSS
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Toggle extraction
  toggleExtraction.addEventListener('change', function() {
    const isEnabled = toggleExtraction.checked;
    
    chrome.storage.local.set({ isEnabled: isEnabled });
    
    // Send message to content script (with error handling)
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: 'toggleExtraction',
          enabled: isEnabled
        }, function(response) {
          // Check for errors but don't crash
          if (chrome.runtime.lastError) {
            console.log('[Popup] Content script not ready:', chrome.runtime.lastError.message);
          }
        });
      }
    });

    updateStatusText(isEnabled);
  });

  // Download text (downloads what's in textarea)
  downloadBtn.addEventListener('click', function() {
    if (capturedTexts.length === 0) {
      alert('No text captured yet. Reload the page (F5) and scroll to capture text.');
      return;
    }

    // Use the cleaned text from textarea (already cleaned by globalFinalCleanup)
    const textContent = textArea.value;
    
    if (!textContent || textContent.length === 0) {
      alert('No text to download.');
      return;
    }
    
    console.log(`Downloading text (${textContent.length} characters)`);
    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `text-${timestamp}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Show feedback
    downloadBtn.innerHTML = '<span>✅</span> Done';
    setTimeout(() => {
      downloadBtn.innerHTML = '<span>📥</span> Download Text';
    }, 1500);
  });

  // Copy all text (copies from textarea)
  copyBtn.addEventListener('click', function() {
    if (capturedTexts.length === 0) {
      alert('No text captured yet. Reload the page (F5) and scroll to capture text.');
      return;
    }

    // Use the text from textarea (already cleaned)
    const textContent = textArea.value;
    
    if (!textContent || textContent.length === 0) {
      alert('No text to copy.');
      return;
    }
    
    navigator.clipboard.writeText(textContent).then(() => {
      copyBtn.innerHTML = '<span>✅</span> Done';
      setTimeout(() => {
        copyBtn.innerHTML = '<span>📋</span> Copy All';
      }, 1500);
    }).catch(err => {
      alert('Failed to copy: ' + err);
    });
  });

  // Clear captured text
  clearBtn.addEventListener('click', function() {
    if (capturedTexts.length === 0) {
      return;
    }

    if (confirm('Are you sure you want to clear all captured text?')) {
      capturedTexts = [];
      
      // Clear from storage
      chrome.storage.local.set({ capturedText: [] });
      
      // Try to tell content script (but don't fail if it's not ready)
      chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, {
            action: 'clearText'
          }, function(response) {
            if (chrome.runtime.lastError) {
              console.log('[Popup] Content script not ready for clear');
            }
          });
        }
      });

      // Update UI
      textCount.textContent = '0';
      lastUpdate.textContent = 'Never';
      textArea.value = '';
      updatePreview();

      clearBtn.innerHTML = '<span>✅</span> Cleared!';
      setTimeout(() => {
        clearBtn.innerHTML = '<span>🗑️</span> Clear';
      }, 2000);
    }
  });

  // Auto-refresh every 2 seconds while popup is open
  setInterval(loadState, 2000);

  // Initial load
  loadState();
});

