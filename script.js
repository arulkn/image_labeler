const imageLoader = document.getElementById('imageLoader');
const canvas = document.getElementById('imageCanvas');
const ctx = canvas.getContext('2d');
const saveButton = document.getElementById('saveButton');
const colorPicker = document.getElementById('colorPicker');
const fontSize = document.getElementById('fontSize');
const deleteButton = document.getElementById('deleteButton');
const addTextButton = document.getElementById('addTextButton');
const newTextInput = document.getElementById('newTextInput');
const sidebar = document.querySelector('.sidebar');
const clearCanvasButton = document.getElementById('clearCanvasButton');
const clearSidebarButton = document.getElementById('clearSidebarButton');

const DEFAULT_COLOR = '#ffffff';
const DEFAULT_FONT_SIZE = 30;
const DEFAULT_FONT_FAMILY = 'Arial';

let image = new Image();
let texts = [];
let selectedText = null;
let isDragging = false;
let startX, startY;
let originalFileName = '';

// Set default values from constants
colorPicker.value = DEFAULT_COLOR;
fontSize.value = DEFAULT_FONT_SIZE;

// Use embedded data or empty array
let sidebarTexts = window.sidebarTextsData || [];

// --- Sidebar Functions ---
function populateSidebar() {
    const sidebarContent = sidebar.querySelector('.sidebar-content');
    sidebarContent.innerHTML = '';
    sidebarTexts.forEach(text => addTextToSidebar(text, sidebarContent));
}

function addTextToSidebar(text, container) {
    const div = document.createElement('div');
    div.className = 'draggable-text';
    div.draggable = true;
    div.innerText = text;
    const deleteIcon = document.createElement('span');
    deleteIcon.className = 'delete-snippet';
    deleteIcon.innerText = ' ✖';
    div.appendChild(deleteIcon);
    container.appendChild(div);

    div.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/plain', text));
    deleteIcon.addEventListener('click', (e) => {
        e.stopPropagation();
        sidebarTexts = sidebarTexts.filter(t => t !== text);
        populateSidebar();
        saveTextList();
    });
}

addTextButton.addEventListener('click', () => {
    const newText = newTextInput.value.trim();
    if (newText && !sidebarTexts.includes(newText)) {
        sidebarTexts.push(newText);
        addTextToSidebar(newText, sidebar.querySelector('.sidebar-content'));
        saveTextList();
        newTextInput.value = '';
    }
});

newTextInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        addTextButton.click();
    }
});

clearSidebarButton.addEventListener('click', () => {
    sidebarTexts = [];
    populateSidebar();
    saveTextList();
});

// --- Canvas Functions ---

function redrawCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (image.src) ctx.drawImage(image, 0, 0);

    texts.forEach(t => {
        ctx.font = `${t.fontSize}px ${DEFAULT_FONT_FAMILY}`;
        ctx.fillStyle = t.color;
        ctx.textBaseline = 'top'; // Consistent baseline
        ctx.fillText(t.text, t.x, t.y);
    });

    if (selectedText) {
        ctx.font = `${selectedText.fontSize}px ${DEFAULT_FONT_FAMILY}`;
        ctx.textBaseline = 'top';
        const textWidth = ctx.measureText(selectedText.text).width;
        const fontSizeValue = selectedText.fontSize;
        ctx.strokeStyle = 'blue';
        ctx.lineWidth = 2;
        ctx.strokeRect(
            selectedText.x - 2,
            selectedText.y - 2,
            textWidth + 4,
            fontSizeValue + 4
        );
    }
}

imageLoader.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    originalFileName = file.name;
    const reader = new FileReader();
    reader.onload = (event) => {
        // Set onload BEFORE src to avoid race condition
        image.onload = () => {
            canvas.width = image.width;
            canvas.height = image.height;
            redrawCanvas();
        };
        image.onerror = () => {
            alert('Failed to load image.');
        };
        image.src = event.target.result;
    };
    reader.readAsDataURL(file);
});

canvas.addEventListener('dragover', (e) => e.preventDefault());

canvas.addEventListener('drop', (e) => {
    e.preventDefault();
    const droppedText = e.dataTransfer.getData('text/plain');
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    const newTextObj = {
        id: Date.now(),
        text: droppedText,
        x,
        y,
        fontSize: parseInt(fontSize.value, 10) || 16,
        color: colorPicker.value
    };
    texts.push(newTextObj);
    selectedText = newTextObj;
    redrawCanvas();
    saveCanvasData();
});

canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;

    selectedText = null;
    // Iterate backwards to select topmost text
    for (let i = texts.length - 1; i >= 0; i--) {
        const t = texts[i];
        ctx.font = `${t.fontSize}px ${DEFAULT_FONT_FAMILY}`;
        ctx.textBaseline = 'top';
        const textWidth = ctx.measureText(t.text).width;
        const textHeight = t.fontSize;

        if (
            mouseX >= t.x &&
            mouseX <= t.x + textWidth &&
            mouseY >= t.y &&
            mouseY <= t.y + textHeight
        ) {
            selectedText = t;
            isDragging = true;
            startX = mouseX - t.x;
            startY = mouseY - t.y;
            // Update UI controls
            colorPicker.value = selectedText.color;
            fontSize.value = selectedText.fontSize;
            break;
        }
    }
    redrawCanvas();
});

canvas.addEventListener('mousemove', (e) => {
    if (isDragging && selectedText) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const mouseX = (e.clientX - rect.left) * scaleX;
        const mouseY = (e.clientY - rect.top) * scaleY;
        selectedText.x = mouseX - startX;
        selectedText.y = mouseY - startY;
        redrawCanvas();
    }
});

canvas.addEventListener('dblclick', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;

    let clickedText = null;
    for (let i = texts.length - 1; i >= 0; i--) {
        const t = texts[i];
        ctx.font = `${t.fontSize}px ${DEFAULT_FONT_FAMILY}`;
        ctx.textBaseline = 'top';
        const textWidth = ctx.measureText(t.text).width;
        const textHeight = t.fontSize;

        if (
            mouseX >= t.x &&
            mouseX <= t.x + textWidth &&
            mouseY >= t.y &&
            mouseY <= t.y + textHeight
        ) {
            clickedText = t;
            break;
        }
    }

    if (clickedText) {
        texts = texts.filter(t => t.id !== clickedText.id);
        if (selectedText && selectedText.id === clickedText.id) {
            selectedText = null;
        }
        redrawCanvas();
        saveCanvasData();
    }
});

canvas.addEventListener('mouseup', () => {
    if (isDragging) {
        isDragging = false;
        saveCanvasData();
    }
});

deleteButton.addEventListener('click', () => {
    if (selectedText) {
        texts = texts.filter(t => t.id !== selectedText.id);
        selectedText = null;
        redrawCanvas();
        saveCanvasData();
    }
});

clearCanvasButton.addEventListener('click', () => {
    texts = [];
    selectedText = null;
    redrawCanvas();
    saveCanvasData();
});

colorPicker.addEventListener('input', () => {
    if (selectedText) {
        selectedText.color = colorPicker.value;
        redrawCanvas();
        saveCanvasData();
    }
});

fontSize.addEventListener('input', () => {
    if (selectedText) {
        selectedText.fontSize = parseInt(fontSize.value, 10) || 16;
        redrawCanvas();
        saveCanvasData();
    }
});

saveButton.addEventListener('click', () => {
    selectedText = null;
    redrawCanvas();
    const link = document.createElement('a');
    const fileName = originalFileName ? originalFileName.split('.').slice(0, -1).join('.') + '-with-text.png' : 'image-with-text.png';
    link.download = fileName;
    link.href = canvas.toDataURL();
    link.click();
});

// --- Persistence (localStorage) ---
function saveCanvasData() {
    localStorage.setItem('canvasTexts', JSON.stringify(texts));
}

function loadCanvasData() {
    const saved = localStorage.getItem('canvasTexts');
    if (saved) {
        try {
            texts = JSON.parse(saved);
            // Ensure backward compatibility: if old format used 'font' string
            texts = texts.map(t => {
                if (typeof t.fontSize === 'undefined') {
                    // Parse old font string like "20px Arial"
                    const size = parseInt(t.font, 10) || 16;
                    return { ...t, fontSize: size };
                }
                return t;
            });
        } catch (e) {
            console.error('Failed to parse canvas data', e);
            texts = [];
        }
    }
}

function saveTextList() {
    localStorage.setItem('sidebarTexts', JSON.stringify(sidebarTexts));
}

function loadTextList() {
    const saved = localStorage.getItem('sidebarTexts');
    if (saved) {
        sidebarTexts = JSON.parse(saved);
    }
}

// --- Initialization ---
loadTextList();
populateSidebar();
loadCanvasData();
redrawCanvas();

window.addEventListener('load', () => {
    clearCanvasButton.click();
});