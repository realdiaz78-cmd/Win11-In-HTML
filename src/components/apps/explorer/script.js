const ICON_PATH = '../../../../public/img/apps/explorer/';



// Sistema de archivos virtual interactivo para Brow11
let fileSystem = {
    home: [
        { id: 'desk', name: 'Escritorio', type: 'folder', icon: `${ICON_PATH}folder.png` },
        { id: 'docs', name: 'Documentos', type: 'folder', icon: `${ICON_PATH}folder.png` },
        { id: 'pics', name: 'Imágenes', type: 'folder', icon: `${ICON_PATH}pics.png` },
        { id: 'down', name: 'Descargas', type: 'folder', icon: `${ICON_PATH}down.png` },
        { id: 'music', name: 'Música', type: 'folder', icon: `${ICON_PATH}music.png` },
        { id: 'vid', name: 'Vídeos', type: 'folder', icon: `${ICON_PATH}vid.png` }
    ],
    desktop: [
        {
            id: 'note1',
            name: 'Bienvenido.txt',
            type: 'file',
            icon: `${ICON_PATH}docs.png`,
            content: '¡Bienvenido a Brow11!\n\nEste archivo se abre automáticamente en el Bloc de notas.'
        }
    ],
    documents: [
        {
            id: 'doc1',
            name: 'Proyecto_Brow11.docx',
            type: 'file',
            icon: `${ICON_PATH}docs.png`,
            content: 'Documento de proyecto Brow11'
        }
    ],
    downloads: [
        { id: 'zip1', name: 'setup.zip', type: 'file', icon: `${ICON_PATH}disc-sm.png` }
    ],
    pictures: [
        {
            id: 'pic1',
            name: 'wallpaper.png',
            type: 'file',
            icon: `${ICON_PATH}pics.png`,
            src: `${ICON_PATH}pics.png`
        }
    ],
    music: [
        { id: 'mus1', name: 'ambient.mp3', type: 'file', icon: `${ICON_PATH}music.png` }
    ],
    videos: [
        { id: 'vid1', name: 'demo.mp4', type: 'file', icon: `${ICON_PATH}vid.png` }
    ],
    thispc: [
        { id: 'c-drive', name: 'OS (C:)', type: 'drive', icon: `${ICON_PATH}disk-sm.png` }
    ],
    'c-drive': [
        { id: 'windows', name: 'Windows', type: 'folder', icon: `${ICON_PATH}folder.png` },
        { id: 'users', name: 'Users', type: 'folder', icon: `${ICON_PATH}folder.png` },
        { id: 'program-files', name: 'Program Files', type: 'folder', icon: `${ICON_PATH}folder.png` }
    ]
};

let currentPath = 'home';
let historyStack = ['home'];
let historyIndex = 0;
let selectedItem = null;
let activeNotepadFile = null;
let activeEdgeFile = null;

const filesGrid = document.getElementById('files-grid');
const breadcrumb = document.getElementById('breadcrumb');
const contextMenu = document.getElementById('context-menu');
const btnRename = document.getElementById('btn-rename');
const btnDelete = document.getElementById('btn-delete');
const ctxEditNotepad = document.getElementById('ctx-edit-notepad');

// Referencias a apps
const notepadWindow = document.getElementById('app-notepad');
const notepadTitle = document.getElementById('notepad-title');
const notepadEditor = document.getElementById('notepad-editor');

const edgeWindow = document.getElementById('app-edge');
const edgeTitle = document.getElementById('edge-title');
const edgeUrl = document.getElementById('edge-url');
const edgeFrame = document.getElementById('edge-frame');

const photosWindow = document.getElementById('app-photos');
const photosTitle = document.getElementById('photos-title');
const photosViewer = document.getElementById('photos-viewer');

function getFileExtension(fileName = '') {
    const parts = fileName.split('.');
    return parts.length > 1 ? parts.pop().toLowerCase() : '';
}

function getDefaultContentForFile(fileName) {
    const ext = getFileExtension(fileName);
    if (ext === 'html') {
        return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>${fileName}</title>
  <style>
    body { font-family: 'Segoe UI', sans-serif; padding: 32px; background: #f8fafc; color: #0f172a; }
    h1 { color: #0078d4; }
  </style>
</head>
<body>
  <h1>Hola desde ${fileName}</h1>
  <p>Renderizado en Microsoft Edge dentro de Brow11.</p>
</body>
</html>`;
    }
    if (ext === 'css') {
        return `/* Estilos para ${fileName} */\nbody {\n  margin: 0;\n  padding: 0;\n}\n`;
    }
    if (ext === 'js') {
        return `// Script ${fileName}\nconsole.log("${fileName} cargado");\n`;
    }
    if (ext === 'txt') {
        return '';
    }
    return '';
}

function updateActionButtons() {
    const hasSelection = Boolean(selectedItem);
    btnRename.disabled = !hasSelection;
    btnDelete.disabled = !hasSelection;
}

function setSelectedItem(item, element = null) {
    document.querySelectorAll('.file-item.selected').forEach(el => {
        el.classList.remove('selected');
    });

    selectedItem = item || null;

    if (selectedItem) {
        const targetEl = element || document.querySelector(`.file-item[data-id="${selectedItem.id}"]`);
        if (targetEl) {
            targetEl.classList.add('selected');
        }
    }

    updateActionButtons();
}

function getIconForFile(fileName) {
    const ext = getFileExtension(fileName);
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) return `${ICON_PATH}pics.png`;
    if (['mp3', 'wav', 'ogg'].includes(ext)) return `${ICON_PATH}music.png`;
    if (['mp4', 'mkv', 'avi', 'mov'].includes(ext)) return `${ICON_PATH}vid.png`;
    if (['zip', 'rar', '7z', 'iso'].includes(ext)) return `${ICON_PATH}disc-sm.png`;
    if (ext === 'html') return `${ICON_PATH}edge.png`;
    return `${ICON_PATH}docs.png`;
}

function closeAllApps() {
    notepadWindow.classList.add('hidden');
    edgeWindow.classList.add('hidden');
    photosWindow.classList.add('hidden');
}

function openNotepad(item) {
    closeAllApps();
    activeNotepadFile = item;
    if (typeof item.content !== 'string') {
        item.content = getDefaultContentForFile(item.name);
    }
    notepadTitle.textContent = `${item.name} - Bloc de notas`;
    notepadEditor.value = item.content;
    notepadWindow.classList.remove('hidden');
    notepadEditor.focus();
}

function openEdge(item) {
    closeAllApps();
    activeEdgeFile = item;
    if (typeof item.content !== 'string') {
        item.content = getDefaultContentForFile(item.name);
    }
    edgeTitle.textContent = `${item.name} - Microsoft Edge`;
    edgeUrl.textContent = `brow11://${currentPath}/${item.name}`;
    edgeFrame.srcdoc = item.content;
    edgeWindow.classList.remove('hidden');
}

function openPhotos(item) {
    closeAllApps();
    photosTitle.textContent = `${item.name} - Fotos`;
    const imgSrc = item.src || getIconForFile(item.name);
    photosViewer.innerHTML = `
        <img src="${imgSrc}" alt="${item.name}" onerror="this.outerHTML='<div class=&quot;photo-placeholder&quot;><strong>${item.name}</strong><span>Vista previa de imagen (.png)</span></div>'">
    `;
    photosWindow.classList.remove('hidden');
}

function openItem(item) {
    if (!item) return;

    if (item.type === 'folder' || item.type === 'drive') {
        navigateTo(item.id);
        return;
    }

    const ext = getFileExtension(item.name);

    if (ext === 'txt' || ext === 'css' || ext === 'js') {
        openNotepad(item);
    } else if (ext === 'html') {
        openEdge(item);
    } else if (ext === 'png') {
        openPhotos(item);
    } else {
        alert(`Abriendo archivo: ${item.name}`);
    }
}

function renderFiles() {
    filesGrid.innerHTML = '';
    setSelectedItem(null);
    const items = fileSystem[currentPath] || [];

    items.forEach(item => {
        const div = document.createElement('div');
        div.className = 'file-item';
        div.dataset.id = item.id;

        div.innerHTML = `
            <img src="${item.icon}" class="file-icon" alt="" onerror="this.outerHTML='<svg class=&quot;fallback-svg&quot; viewBox=&quot;0 0 24 24&quot;><path fill=&quot;currentColor&quot; d=&quot;M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z&quot;/></svg>'">
            <span class="file-name">${item.name}</span>
        `;

        div.addEventListener('click', (e) => {
            e.stopPropagation();
            setSelectedItem(item, div);
        });

        div.addEventListener('dblclick', () => {
            setSelectedItem(item, div);
            openItem(item);
        });

        div.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            setSelectedItem(item, div);
            showContextMenu(e.clientX, e.clientY);
        });

        filesGrid.appendChild(div);
    });

    updateBreadcrumb();
}

// Deseleccionar al hacer clic en un área vacía del grid
filesGrid.addEventListener('click', () => {
    setSelectedItem(null);
});

// Menú contextual en espacio vacío del grid
filesGrid.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    setSelectedItem(null);
    showContextMenu(e.clientX, e.clientY);
});

function navigateTo(path) {
    if (!fileSystem[path]) {
        fileSystem[path] = [];
    }
    currentPath = path;
    historyStack = historyStack.slice(0, historyIndex + 1);
    historyStack.push(path);
    historyIndex = historyStack.length - 1;
    renderFiles();

    document.querySelectorAll('.sidebar-item').forEach(el => {
        el.classList.toggle('active', el.dataset.path === path);
    });
}

function updateBreadcrumb() {
    breadcrumb.innerHTML = `<span>Este equipo > ${currentPath.toUpperCase()}</span>`;
}

// Navegación barra lateral
document.querySelectorAll('.sidebar-item').forEach(item => {
    item.addEventListener('click', () => {
        navigateTo(item.dataset.path);
    });
});

// Botones navegación superior
document.getElementById('btn-back').addEventListener('click', () => {
    if (historyIndex > 0) {
        historyIndex--;
        currentPath = historyStack[historyIndex];
        renderFiles();
    }
});

document.getElementById('btn-forward').addEventListener('click', () => {
    if (historyIndex < historyStack.length - 1) {
        historyIndex++;
        currentPath = historyStack[historyIndex];
        renderFiles();
    }
});

document.getElementById('btn-up').addEventListener('click', () => {
    navigateTo('home');
});

// Crear nueva carpeta
function createNewFolder() {
    const folderName = prompt("Nombre de la nueva carpeta:", "Nueva carpeta");
    if (folderName && folderName.trim()) {
        if (!fileSystem[currentPath]) fileSystem[currentPath] = [];
        fileSystem[currentPath].push({
            id: 'folder_' + Date.now(),
            name: folderName.trim(),
            type: 'folder',
            icon: `${ICON_PATH}folder.png`
        });
        renderFiles();
    }
}

// Crear nuevo archivo y abrirlo según su extensión
function createNewFile() {
    const fileName = prompt("Nombre del nuevo archivo (ej. nota.txt, pagina.html, estilo.css, app.js, imagen.png):", "Nuevo archivo.txt");
    if (fileName && fileName.trim()) {
        if (!fileSystem[currentPath]) fileSystem[currentPath] = [];
        const cleanName = fileName.trim();
        const newFile = {
            id: 'file_' + Date.now(),
            name: cleanName,
            type: 'file',
            icon: getIconForFile(cleanName),
            content: getDefaultContentForFile(cleanName)
        };
        fileSystem[currentPath].push(newFile);
        renderFiles();
        openItem(newFile);
    }
}

// Renombrar elemento seleccionado
function renameSelectedItem() {
    if (!selectedItem) return;
    const targetItem = selectedItem;
    const itemEl = document.querySelector(`.file-item[data-id="${targetItem.id}"]`);
    if (!itemEl) return;

    const nameSpan = itemEl.querySelector('.file-name');
    if (!nameSpan) return;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'file-name-input';
    input.value = targetItem.name;

    nameSpan.replaceWith(input);
    input.focus();
    input.select();

    let isFinished = false;

    const saveRename = () => {
        if (isFinished) return;
        isFinished = true;

        const newName = input.value.trim();
        if (newName) {
            targetItem.name = newName;
            if (targetItem.type === 'file') {
                targetItem.icon = getIconForFile(newName);
            }
        }
        renderFiles();
    };

    const cancelRename = () => {
        if (isFinished) return;
        isFinished = true;
        renderFiles();
    };

    input.addEventListener('blur', saveRename);
    input.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.key === 'Enter') {
            e.preventDefault();
            saveRename();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            cancelRename();
        }
    });
}

// Eliminar elemento seleccionado
function deleteSelectedItem() {
    if (!selectedItem) return;
    const targetId = selectedItem.id;
    fileSystem[currentPath] = (fileSystem[currentPath] || []).filter(i => i.id !== targetId);
    setSelectedItem(null);
    renderFiles();
}

// Eventos de botones de acción (Barra superior)
document.getElementById('btn-new-folder').addEventListener('click', (e) => {
    e.stopPropagation();
    createNewFolder();
});

document.getElementById('btn-new-file').addEventListener('click', (e) => {
    e.stopPropagation();
    createNewFile();
});

btnRename.addEventListener('click', (e) => {
    e.stopPropagation();
    renameSelectedItem();
});

btnDelete.addEventListener('click', (e) => {
    e.stopPropagation();
    deleteSelectedItem();
});

// Atajos de teclado (F2 para renombrar, Supr para eliminar)
document.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.key === 'F2' && selectedItem) {
        e.preventDefault();
        renameSelectedItem();
    } else if (e.key === 'Delete' && selectedItem) {
        e.preventDefault();
        deleteSelectedItem();
    }
});

// Menú contextual
function showContextMenu(x, y) {
    const isHtmlFile = selectedItem && selectedItem.type === 'file' && getFileExtension(selectedItem.name) === 'html';

    document.getElementById('ctx-open').style.display = selectedItem ? 'flex' : 'none';
    ctxEditNotepad.classList.toggle('hidden', !isHtmlFile);
    document.getElementById('ctx-rename').style.display = selectedItem ? 'flex' : 'none';
    document.getElementById('ctx-delete').style.display = selectedItem ? 'flex' : 'none';

    contextMenu.style.left = `${x}px`;
    contextMenu.style.top = `${y}px`;
    contextMenu.classList.remove('hidden');
}

function hideContextMenu() {
    contextMenu.classList.add('hidden');
}

document.addEventListener('click', hideContextMenu);

document.getElementById('ctx-open').addEventListener('click', () => {
    hideContextMenu();
    if (!selectedItem) return;
    openItem(selectedItem);
});

ctxEditNotepad.addEventListener('click', () => {
    hideContextMenu();
    if (!selectedItem) return;
    openNotepad(selectedItem);
});

document.getElementById('ctx-new-folder').addEventListener('click', () => {
    hideContextMenu();
    createNewFolder();
});

document.getElementById('ctx-new-file').addEventListener('click', () => {
    hideContextMenu();
    createNewFile();
});

document.getElementById('ctx-rename').addEventListener('click', () => {
    hideContextMenu();
    renameSelectedItem();
});

document.getElementById('ctx-delete').addEventListener('click', () => {
    hideContextMenu();
    deleteSelectedItem();
});

// Controles de Notepad
document.getElementById('notepad-save').addEventListener('click', () => {
    if (!activeNotepadFile) return;
    activeNotepadFile.content = notepadEditor.value;
    if (activeEdgeFile && activeEdgeFile.id === activeNotepadFile.id) {
        edgeFrame.srcdoc = activeNotepadFile.content;
    }
});

document.getElementById('notepad-close').addEventListener('click', () => {
    if (activeNotepadFile) {
        activeNotepadFile.content = notepadEditor.value;
    }
    activeNotepadFile = null;
    notepadWindow.classList.add('hidden');
});

// Controles de Edge
document.getElementById('edge-edit-notepad').addEventListener('click', () => {
    if (!activeEdgeFile) return;
    openNotepad(activeEdgeFile);
});

document.getElementById('edge-refresh').addEventListener('click', () => {
    if (!activeEdgeFile) return;
    edgeFrame.srcdoc = activeEdgeFile.content || '';
});

document.getElementById('edge-close').addEventListener('click', () => {
    activeEdgeFile = null;
    edgeWindow.classList.add('hidden');
});

// Controles de Fotos
document.getElementById('photos-close').addEventListener('click', () => {
    photosWindow.classList.add('hidden');
});

// Inicializar vista
renderFiles();
