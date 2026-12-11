// Sistema de archivos virtual interactivo para Brow11
let fileSystem = {
    home: [
        { id: 'desk', name: 'Escritorio', type: 'folder', icon: 'folder.png' },
        { id: 'docs', name: 'Documentos', type: 'folder', icon: 'folder.png' },
        { id: 'pics', name: 'Imágenes', type: 'folder', icon: 'pics.png' },
        { id: 'down', name: 'Descargas', type: 'folder', icon: 'down.png' },
        { id: 'music', name: 'Música', type: 'folder', icon: 'music.png' },
        { id: 'vid', name: 'Vídeos', type: 'folder', icon: 'vid.png' }
    ],
    desktop: [
        { id: 'note1', name: 'Bienvenido.txt', type: 'file', icon: 'docs.png' }
    ],
    documents: [
        { id: 'doc1', name: 'Proyecto_Brow11.docx', type: 'file', icon: 'docs.png' }
    ],
    downloads: [
        { id: 'zip1', name: 'setup.zip', type: 'file', icon: 'disc-sm.png' }
    ],
    pictures: [
        { id: 'pic1', name: 'wallpaper.jpg', type: 'file', icon: 'pics.png' }
    ],
    music: [
        { id: 'mus1', name: 'ambient.mp3', type: 'file', icon: 'music.png' }
    ],
    videos: [
        { id: 'vid1', name: 'demo.mp4', type: 'file', icon: 'vid.png' }
    ],
    thispc: [
        { id: 'c-drive', name: 'OS (C:)', type: 'drive', icon: 'disk-sm.png' }
    ],
    'c-drive': [
        { id: 'windows', name: 'Windows', type: 'folder', icon: 'folder.png' },
        { id: 'users', name: 'Users', type: 'folder', icon: 'folder.png' },
        { id: 'program-files', name: 'Program Files', type: 'folder', icon: 'folder.png' }
    ]
};

let currentPath = 'home';
let historyStack = ['home'];
let historyIndex = 0;
let selectedItem = null;

const filesGrid = document.getElementById('files-grid');
const breadcrumb = document.getElementById('breadcrumb');
const contextMenu = document.getElementById('context-menu');

function renderFiles() {
    filesGrid.innerHTML = '';
    const items = fileSystem[currentPath] || [];
    selectedItem = null;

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
            document.querySelectorAll('.file-item').forEach(el => el.classList.remove('selected'));
            div.classList.add('selected');
            selectedItem = item;
        });

        div.addEventListener('dblclick', () => {
            if (item.type === 'folder' || item.type === 'drive') {
                navigateTo(item.id);
            }
        });

        div.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            div.click();
            showContextMenu(e.clientX, e.clientY);
        });

        filesGrid.appendChild(div);
    });

    updateBreadcrumb();
}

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
            icon: 'folder.png'
        });
        renderFiles();
    }
}

// Crear nuevo archivo
function createNewFile() {
    const fileName = prompt("Nombre del nuevo archivo:", "Nuevo archivo.txt");
    if (fileName && fileName.trim()) {
        if (!fileSystem[currentPath]) fileSystem[currentPath] = [];
        fileSystem[currentPath].push({
            id: 'file_' + Date.now(),
            name: fileName.trim(),
            type: 'file',
            icon: 'docs.png'
        });
        renderFiles();
    }
}

// Borrar elemento seleccionado
function deleteSelectedItem() {
    if (!selectedItem) {
        alert("Selecciona un archivo o carpeta primero.");
        return;
    }
    fileSystem[currentPath] = (fileSystem[currentPath] || []).filter(i => i.id !== selectedItem.id);
    selectedItem = null;
    renderFiles();
}

// Renombrar elemento seleccionado
function renameSelectedItem() {
    if (!selectedItem) {
        alert("Selecciona un archivo o carpeta primero.");
        return;
    }
    const itemEl = document.querySelector(`.file-item[data-id="${selectedItem.id}"]`);
    if (!itemEl) return;

    const nameSpan = itemEl.querySelector('.file-name');
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'file-name-input';
    input.value = selectedItem.name;

    nameSpan.replaceWith(input);
    input.focus();
    input.select();

    const saveRename = () => {
        const newName = input.value.trim();
        if (newName) {
            selectedItem.name = newName;
        }
        renderFiles();
    };

    input.addEventListener('blur', saveRename);
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') saveRename();
        if (e.key === 'Escape') renderFiles();
    });
}

document.getElementById('btn-new-folder').addEventListener('click', createNewFolder);
document.getElementById('btn-new-file').addEventListener('click', createNewFile);
document.getElementById('btn-rename').addEventListener('click', renameSelectedItem);
document.getElementById('btn-delete').addEventListener('click', deleteSelectedItem);

// Menú contextual
function showContextMenu(x, y) {
    contextMenu.style.left = `${x}px`;
    contextMenu.style.top = `${y}px`;
    contextMenu.classList.remove('hidden');
}

function hideContextMenu() {
    contextMenu.classList.add('hidden');
}

document.addEventListener('click', (e) => {
    hideContextMenu();
    if (!e.target.closest('.file-item')) {
        document.querySelectorAll('.file-item').forEach(el => el.classList.remove('selected'));
        selectedItem = null;
    }
});

document.getElementById('ctx-open').addEventListener('click', () => {
    hideContextMenu();
    if (selectedItem && (selectedItem.type === 'folder' || selectedItem.type === 'drive')) {
        navigateTo(selectedItem.id);
    }
});

document.getElementById('ctx-new-file').addEventListener('click', () => {
    hideContextMenu();
    createNewFile();
});

document.getElementById('ctx-delete').addEventListener('click', () => {
    hideContextMenu();
    deleteSelectedItem();
});

document.getElementById('ctx-rename').addEventListener('click', () => {
    hideContextMenu();
    renameSelectedItem();
});

document.getElementById('ctx-new-folder').addEventListener('click', () => {
    hideContextMenu();
    createNewFolder();
});

// Inicializar vista
renderFiles();
