const fs = require('fs');
let content = fs.readFileSync('index.html', 'utf8');

const regex = /<!-- =========================== WOW OVERLAYS \(CÁC MÀN HÌNH POPUP CHUYÊN SÂU\) =========================== -->[\s\S]*?<div class="universal-lightbox" id="universal-lightbox">\s*<button class="lb-close" onclick="closeLightbox\(\)">×<\/button>\s*<img src="" id="lb-image" alt="Fullscreen Evidence">\s*<div class="lb-caption" id="lb-caption"><\/div>\s*<\/div>/;

const replacement = `<!-- =========================== MIND MAP OVERLAY =========================== -->
    <div id="mindmap-overlay" class="mindmap-overlay">
        <button class="mindmap-close-btn" onclick="closeMindmap()"><i class="fas fa-times"></i></button>
        <!-- The visible viewport -->
        <div id="mindmap-viewport" class="mindmap-viewport">
            <!-- The massive space for panning -->
            <div id="mindmap-canvas" class="mindmap-canvas">
                <!-- SVG layer for lines -->
                <svg id="mindmap-edges" width="100%" height="100%"></svg>
                <!-- HTML layer for nodes (injected by JS) -->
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
    </div>`;

if (regex.test(content)) {
    content = content.replace(regex, replacement);
    fs.writeFileSync('index.html', content);
    console.log("Success");
} else {
    console.log("Regex not matched!");
}
