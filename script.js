// === APP STATE ===
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// === DOM ELEMENTS ===
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const taskCount = document.getElementById('taskCount');
const clearCompletedBtn = document.getElementById('clearCompleted');
const filterBtns = document.querySelectorAll('.filters button');
const dateDisplay = document.getElementById('dateDisplay');

// === DISPLAY DATE ===
const today = new Date();
dateDisplay.textContent = today.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
});

// === FUNCTIONS ===
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function renderTasks() {
    taskList.innerHTML = '';

    let filtered = tasks;
    if (currentFilter === 'active') filtered = tasks.filter(t => !t.completed);
    if (currentFilter === 'completed') filtered = tasks.filter(t => t.completed);

    if (filtered.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <div class="icon">${currentFilter === 'completed' ? '🎉' : '📋'}</div>
                <p>${currentFilter === 'completed' ? 'No completed tasks yet' : currentFilter === 'active' ? 'All tasks are done!' : 'No tasks yet. Add one above!'}</p>
            </div>
        `;
    } else {
        filtered.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item${task.completed ? ' completed' : ''}`;
            li.dataset.id = task.id;

            li.innerHTML = `
                <div class="checkbox" onclick="toggleTask(${task.id})"></div>
                <span class="task-text" ondblclick="editTask(${task.id})">${escapeHTML(task.text)}</span>
                <button class="delete-btn" onclick="deleteTask(${task.id})">✕</button>
            `;

            taskList.appendChild(li);
        });
    }

    const activeCount = tasks.filter(t => !t.completed).length;
    taskCount.textContent = `${activeCount} task${activeCount !== 1 ? 's' : ''} left`;
}

function addTask() {
    const text = taskInput.value.trim();
    if (!text) {
        taskInput.focus();
        return;
    }

    tasks.push({
        id: Date.now(),
        text: text,
        completed: false
    });

    taskInput.value = '';
    taskInput.focus();
    saveTasks();
    renderTasks();
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
}

function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const li = document.querySelector(`.task-item[data-id="${id}"]`);
    li.classList.add('editing');

    const input = document.createElement('input');
    input.className = 'edit-input';
    input.value = task.text;
    li.insertBefore(input, li.querySelector('.delete-btn'));
    input.focus();
    input.select();

    function finishEdit() {
        const newText = input.value.trim();
        if (newText) {
            task.text = newText;
            saveTasks();
        }
        renderTasks();
    }

    input.addEventListener('blur', finishEdit);
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') finishEdit();
        if (e.key === 'Escape') renderTasks();
    });
}

// === EVENT LISTENERS ===
addBtn.addEventListener('click', addTask);

taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addTask();
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

clearCompletedBtn.addEventListener('click', () => {
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    renderTasks();
});

// Expose functions to window for inline onclick handlers
window.toggleTask = toggleTask;
window.deleteTask = deleteTask;
window.editTask = editTask;

// === INIT ===
renderTasks();