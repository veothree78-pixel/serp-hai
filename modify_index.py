import re

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Pattern captures from WOW OVERLAYS to the end of universal-lightbox
pattern = r'<!-- =========================== WOW OVERLAYS.*<div class="lb-caption" id="lb-caption"></div>\n    </div>'

replacement = """<!-- =========================== MIND MAP OVERLAY =========================== -->
    <div id="mindmap-overlay" class="mindmap-overlay">
        <button class="mindmap-close-btn" onclick="closeMindmap()"><i class="fas fa-times"></i></button>
        <div id="mindmap-viewport" class="mindmap-viewport">
            <div id="mindmap-canvas" class="mindmap-canvas">
                <svg id="mindmap-edges" width="100%" height="100%"></svg>
                <div id="mindmap-nodes" class="mindmap-nodes"></div>
            </div>
        </div>
    </div>

    <!-- UNIVERSAL LIGHTBOX -->
    <div class="universal-lightbox" id="universal-lightbox">
        <button class="lb-close" onclick="closeLightbox()">&times;</button>
        <img src="" id="lb-image" alt="Fullscreen Evidence" style="display: none;">
        <div id="lb-html" style="display: none;" class="lb-html-container"></div>
        <div class="lb-caption" id="lb-caption"></div>
    </div>"""

# Replace
new_content = re.sub(pattern, replacement, content, flags=re.DOTALL)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(new_content)

print("Replaced successfully!")
