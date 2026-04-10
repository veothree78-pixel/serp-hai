const fs = require('fs');
let css = fs.readFileSync('style.css', 'utf8');

// The marker to cut off
const cutIndex = css.indexOf('.wow-screen {');
if (cutIndex !== -1) {
    css = css.substring(0, cutIndex);
}

const newCss = `
/* ======================== MINDMAP OVERLAY ======================== */
.mindmap-overlay {
    position: fixed;
    top: 0; left: 0; width: 100vw; height: 100vh;
    background: #0a0a0a; /* Obsidian */
    z-index: 9999;
    display: none;
    overflow: hidden;
    user-select: none;
}
.mindmap-close-btn {
    position: absolute; top: 30px; right: 40px; font-size: 36px; color: #fff;
    background: transparent; border: none; cursor: pointer; z-index: 10010;
    transition: color 0.3s;
}
.mindmap-close-btn:hover { color: #aaa; }

.mindmap-viewport {
    width: 100%; height: 100%;
    position: relative;
    cursor: grab;
}
.mindmap-viewport:active { cursor: grabbing; }

/* The Canvas that contains everything and gets translated */
.mindmap-canvas {
    position: absolute;
    top: 50%; left: 50%; /* Center the origin */
    width: 0; height: 0;
    will-change: transform;
}

#mindmap-edges {
    position: absolute;
    top: -5000px; left: -5000px;
    width: 10000px; height: 10000px;
    pointer-events: none;
    z-index: 1;
}

#mindmap-nodes {
    position: absolute; top: 0; left: 0;
    z-index: 2;
}

/* Base Node CSS */
.map-node {
    position: absolute;
    /* Center it around its x,y */
    transform: translate(-50%, -50%);
    background: #111;
    border: 2px solid #3366ff;
    border-radius: 50%;
    width: 80px; height: 80px;
    display: flex; justify-content: center; align-items: center;
    box-shadow: 0 0 15px rgba(51, 102, 255, 0.4);
    transition: transform 0.3s cubic-bezier(0.2,0.8,0.2,1), box-shadow 0.3s;
    cursor: pointer;
}
.map-node:hover {
    transform: translate(-50%, -50%) scale(1.1);
    box-shadow: 0 0 30px rgba(51, 102, 255, 0.8), inset 0 0 10px rgba(255,255,255,0.2);
}
.map-node img {
    width: 60%; height: 60%;
    object-fit: contain;
    border-radius: 50%;
}
.map-node-title {
    position: absolute;
    top: 90px;
    white-space: nowrap;
    color: #f8fafc;
    font-size: 16px;
    font-weight: 500;
    text-shadow: 0 2px 4px rgba(0,0,0,0.8);
    pointer-events: none;
}
.map-node.root-node {
    width: 100px; height: 100px;
    border: 3px solid #fff;
    box-shadow: 0 0 30px rgba(255, 255, 255, 0.3);
}
.map-node.root-node img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover;}
.map-node.root-node .map-node-title { font-size: 20px; font-weight: 700; top: 110px; }

/* Lightbox Framework Override */
.universal-lightbox { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.9); backdrop-filter: blur(10px); z-index: 100000; display: none; justify-content: center; align-items: center; flex-direction: column; opacity: 0; transition: opacity 0.3s; }
.universal-lightbox.active { display: flex; opacity: 1; }
.lb-close { position: absolute; top: 20px; right: 30px; font-size: 40px; color: #fff; background: transparent; border: none; cursor: pointer; transition: 0.3s; z-index: 10; }
.lb-close:hover { color: #ef4444; transform: rotate(90deg); }
#lb-image { max-width: 90%; max-height: 80vh; border-radius: 8px; box-shadow: 0 20px 60px rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.1); object-fit: contain; }

/* CPA 17K Custom HTML Box */
.cpa-widget-box {
    background: #111;
    border: 2px solid #3366ff;
    padding: 60px;
    border-radius: 20px;
    text-align: center;
    box-shadow: 0 0 40px rgba(51, 102, 255, 0.4);
}
.cpa-title { color: #f8fafc; font-size: 24px; font-weight: 500; margin-bottom: 20px; }
.cpa-number {
    font-size: 80px; font-weight: 900; color: #fff;
    text-shadow: 0 0 20px rgba(51, 102, 255, 0.8);
}
.cpa-number.neon-flash {
    animation: flashCpa 0.1s infinite alternate;
}
@keyframes flashCpa {
    0% { color: #fff; text-shadow: 0 0 20px rgba(51, 102, 255, 0.8); }
    100% { color: #4fc3f7; text-shadow: 0 0 40px #4fc3f7, 0 0 60px #fff; }
}
`;

fs.writeFileSync('style.css', css + newCss);
console.log("CSS Updated!");
