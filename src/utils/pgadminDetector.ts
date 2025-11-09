
export class PgAdminDetector {
  // Store the iframe document where we found the button
  private static activeIframeDoc: Document | null = null;

  static isPgAdmin(): boolean {
    const url = window.location.href.toLowerCase();
    const title = document.title.toLowerCase();
    
    return url.includes('pgadmin') || 
           url.includes('/browser/') || 
           title.includes('pgadmin');
  }

  /**
   * Wait for execute button to appear (handles late rendering)
   */
  static async findExecuteButton(): Promise<HTMLButtonElement | null> {
    console.log('🔍 Waiting for execute button...');
    console.log('  - Total buttons NOW:', document.querySelectorAll('button').length);

    return new Promise((resolve) => {
      let checkCount = 0;
      const maxWaitTime = 60000; // 60 seconds
      const startTime = Date.now();

      // Check immediately first
      const immediate = this.searchForButton();
      if (immediate) {
        console.log('✅ Button found immediately!');
        resolve(immediate);
        return;
      }

      // Watch for DOM changes
      const observer = new MutationObserver(() => {
        const button = this.searchForButton();
        if (button) {
          console.log('✅ Button appeared in DOM!');
          observer.disconnect();
          clearInterval(intervalCheck);
          resolve(button);
        }
      });

      // Start observing
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
      });

      // Also check periodically (backup in case mutation observer misses it)
      const intervalCheck = setInterval(() => {
        checkCount++;
        const elapsed = Date.now() - startTime;
        
        if (elapsed > maxWaitTime) {
          console.log('❌ Timeout: Button not found after 60 seconds');
          observer.disconnect();
          clearInterval(intervalCheck);
          resolve(null);
          return;
        }

        if (checkCount % 10 === 0) {
          console.log(`  ⏳ Still waiting... (${Math.floor(elapsed / 1000)}s)`);
          console.log(`     Total buttons now: ${document.querySelectorAll('button').length}`);
          
          // DEBUG: Check what buttons exist
          const withDataLabel = document.querySelectorAll('button[data-label]');
          console.log(`     Buttons with data-label: ${withDataLabel.length}`);
          if (withDataLabel.length > 0) {
            console.log('     Sample labels:', 
              Array.from(withDataLabel).slice(0, 5).map(b => b.getAttribute('data-label')));
          }
        }

        const button = this.searchForButton();
        if (button) {
          console.log('✅ Button found via interval check!');
          observer.disconnect();
          clearInterval(intervalCheck);
          resolve(button);
        }
      }, 500);
    });
  }

  /**
   * Search for execute button in current DOM (including iframes)
   */
  private static searchForButton(): HTMLButtonElement | null {
    // Search in main document
    let button = this.searchInContext(document);
    if (button) {
      this.activeIframeDoc = null; // Found in main doc
      return button;
    }

    // Search in all iframes
    const iframes = document.querySelectorAll('iframe');
    console.log(`  🔍 Found ${iframes.length} iframes, searching...`);
    
    for (const iframe of iframes) {
      try {
        const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
        if (iframeDoc) {
          button = this.searchInContext(iframeDoc);
          if (button) {
            console.log('  ✅ Found button in IFRAME!');
            this.activeIframeDoc = iframeDoc; // Store iframe doc
            return button;
          }
        }
      } catch (e) {
        // Cross-origin iframe, skip
        console.log('  ⚠️ Cannot access iframe (cross-origin)');
      }
    }

    return null;
  }

  /**
   * Search in a specific document context
   */
  private static searchInContext(doc: Document): HTMLButtonElement | null {
    // Strategy 1: Exact data-label match
    let button = doc.querySelector('button[data-label="Execute script"]') as HTMLButtonElement;
    if (button && this.isVisible(button)) {
      console.log('  ✓ Found via data-label="Execute script"');
      return button;
    }

    button = doc.querySelector('button[data-label="Execute query"]') as HTMLButtonElement;
    if (button && this.isVisible(button)) {
      console.log('  ✓ Found via data-label="Execute query"');
      return button;
    }

    // Strategy 2: Partial match - scan all buttons with data-label
    const allButtons = doc.querySelectorAll('button[data-label]');
    for (const btn of allButtons) {
      const label = btn.getAttribute('data-label') || '';
      if (label.toLowerCase().includes('execute') && this.isVisible(btn)) {
        console.log('  ✓ Found via partial data-label match:', label);
        return btn as HTMLButtonElement;
      }
    }

    // Strategy 3: aria-label
    button = doc.querySelector('button[aria-label*="Execute"]') as HTMLButtonElement;
    if (button && this.isVisible(button)) {
      console.log('  ✓ Found via aria-label');
      return button;
    }

    // Strategy 4: SVG play icon
    const svgPath = 'M8 6.82v10.36c0 .79.87 1.27 1.54.84l8.14-5.18c.62-.39.62-1.29 0-1.69L9.54 5.98C8.87 5.55 8 6.03 8 6.82';
    const svg = doc.querySelector(`svg path[d="${svgPath}"]`);
    if (svg) {
      button = svg.closest('button') as HTMLButtonElement;
      if (button && this.isVisible(button)) {
        console.log('  ✓ Found via SVG play icon');
        return button;
      }
    }

    return null;
  }

  static isVisible(element: Element): boolean {
    const rect = element.getBoundingClientRect();
    const style = window.getComputedStyle(element);
    
    return rect.width > 0 && 
           rect.height > 0 && 
           style.display !== 'none' && 
           style.visibility !== 'hidden' &&
           style.opacity !== '0';
  }

  static findQueryEditor(): any {
    // Get the document context (main or iframe where button was found)
    const doc = this.activeIframeDoc || document;
    
    console.log('🔍 Looking for editor in', this.activeIframeDoc ? 'IFRAME' : 'main document');

    // CodeMirror 6 - the contenteditable div
    const cmContent = doc.querySelector('.cm-content[contenteditable="true"]');
    if (cmContent) {
      console.log('✅ Found CodeMirror 6 editor');
      return cmContent;
    }

    // CodeMirror 5
    const cm = doc.querySelector('.CodeMirror') as any;
    if (cm?.CodeMirror) {
      console.log('✅ Found CodeMirror 5');
      return cm;
    }

    // Textarea
    const textarea = doc.querySelector('textarea');
    if (textarea) {
      console.log('✅ Found textarea');
      return textarea;
    }

    console.log('❌ No editor found');
    return null;
  }

  static getQueryText(editor: any): string {
    if (!editor) {
      console.log('❌ No editor provided');
      return '';
    }

    // CodeMirror 6 - extract from contenteditable div
    if (editor.classList?.contains('cm-content')) {
      const text = editor.textContent || '';
      console.log('📝 Got', text.length, 'chars from CodeMirror 6');
      return text;
    }

    // CodeMirror 5
    if (editor.CodeMirror) {
      return editor.CodeMirror.getValue();
    }

    // Textarea
    if (editor.value !== undefined) {
      return editor.value;
    }

    console.log('❌ Could not get text from editor');
    return '';
  }
}
