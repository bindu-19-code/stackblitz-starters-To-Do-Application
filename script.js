class TodoApp {
  constructor() {
    this.taskInput = document.getElementById('taskInput');
    this.addBtn = document.getElementById('addBtn');
    this.taskList = document.getElementById('taskList');

    this.officeTab = document.getElementById('officeTab');
    this.personalTab = document.getElementById('personalTab');

    this.emptyState = document.getElementById('emptyState');
    this.todoContainer = document.getElementById('todoContainer');

    this.prevBtn = document.getElementById('prevBtn');
    this.nextBtn = document.getElementById('nextBtn');
    this.pageNumber = document.getElementById('pageNumber');
    this.searchInput = document.getElementById('searchInput');

    this.officeTasks = JSON.parse(localStorage.getItem('officeTasks')) || [];
    this.personalTasks =
      JSON.parse(localStorage.getItem('personalTasks')) || [];

    this.currentSection = null;
    this.currentPage = 1;
    this.tasksPerPage = 5;
    this.selectedInputEnergy = 'low';
    this.currentMoodFilter = 'all';

    this.initEvents();
  }

  initEvents() {
    this.officeTab.addEventListener('click', () => this.officeSection());
    this.personalTab.addEventListener('click', () => this.personalSection());
    this.prevBtn.addEventListener('click', () => this.prevPage());
    this.nextBtn.addEventListener('click', () => this.nextPage());
    this.addBtn.addEventListener('click', () => this.addSection());
    this.searchInput.addEventListener('input', () => {
      this.currentPage = 1;
      this.renderTasks();
    });

    document.querySelectorAll('.energy-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        document.querySelector('.energy-btn.active').classList.remove('active');
        const targetBtn = e.target.closest('.energy-btn');
        targetBtn.classList.add('active');
        this.selectedInputEnergy = targetBtn.dataset.energy;
      });
    });

    document.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        document.querySelector('.filter-btn.active').classList.remove('active');
        const targetBtn = e.target.closest('.filter-btn');
        targetBtn.classList.add('active');
        this.currentMoodFilter = targetBtn.dataset.filter;
        this.currentPage = 1;
        this.renderTasks();
      });
    });
  }

  officeSection() {
    this.currentSection = 'office';
    this.currentPage = 1;
    this.officeTab.classList.add('active');
    this.personalTab.classList.remove('active');
    this.emptyState.style.display = 'none';
    this.todoContainer.style.display = 'block';
    this.renderTasks();
  }

  personalSection() {
    this.currentSection = 'personal';
    this.currentPage = 1;
    this.personalTab.classList.add('active');
    this.officeTab.classList.remove('active');
    this.emptyState.style.display = 'none';
    this.todoContainer.style.display = 'block';
    this.renderTasks();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.renderTasks();
    }
  }

  nextPage() {
    const tasks = this.getFilteredTasks();
    const totalPages = Math.ceil(tasks.length / this.tasksPerPage);
    if (this.currentPage < totalPages) {
      this.currentPage++;
      this.renderTasks();
    }
  }

  addSection() {
    if (this.currentSection === null) {
      alert('Select a section');
      return;
    }
    const text = this.taskInput.value.trim();
    if (text === '') {
      alert('Enter a task');
      return;
    }
    const tasks = this.getCurrentTasks();
    tasks.push({
      id: Date.now(),
      text: text,
      completed: false,
      energy: this.selectedInputEnergy,
    });

    this.saveTasks();
    this.renderTasks();
    this.taskInput.value = '';
  }

  saveTasks() {
    localStorage.setItem('officeTasks', JSON.stringify(this.officeTasks));
    localStorage.setItem('personalTasks', JSON.stringify(this.personalTasks));
  }

  getCurrentTasks() {
    return this.currentSection === 'office'
      ? this.officeTasks
      : this.personalTasks;
  }

  getFilteredTasks() {
    const allTasks = this.getCurrentTasks();
    const searchQuery = this.searchInput.value.toLowerCase().trim();

    return allTasks.filter((task) => {
      const matchesSearch = task.text.toLowerCase().includes(searchQuery);
      const matchesMood =
        this.currentMoodFilter === 'all' ||
        task.energy === this.currentMoodFilter;
      return matchesSearch && matchesMood;
    });
  }

  renderTasks() {
    this.taskList.innerHTML = '';
    const filteredRootTasks = this.getFilteredTasks();
    const allTasks = this.getCurrentTasks();

    const start = (this.currentPage - 1) * this.tasksPerPage;
    const paginatedTasks = filteredRootTasks.slice(
      start,
      start + this.tasksPerPage
    );

    this.pageNumber.innerHTML = this.currentPage;

    paginatedTasks.forEach((task) => {
      const li = document.createElement('li');

      // 1. LEFT CONTAINER (Checkbox + Text Span)
      const leftDiv = document.createElement('div');
      leftDiv.style.display = 'flex';
      leftDiv.style.alignItems = 'center';
      leftDiv.style.gap = '10px';
      leftDiv.style.flex = '1';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = task.completed;
      checkbox.className = 'task-check';
      checkbox.addEventListener('change', () => {
        task.completed = checkbox.checked;
        this.saveTasks();
        this.renderTasks();
      });

      // Display the text alongside its mood icon badge
      const span = document.createElement('span');
      const energyEmoji =
        task.energy === 'low' ? '☕' : task.energy === 'medium' ? '⚡' : '🔥';
      span.innerHTML = `${energyEmoji} ${task.text}`;
      if (task.completed) span.className = 'completed';

      leftDiv.appendChild(checkbox);
      leftDiv.appendChild(span);

      // 2. RIGHT CONTAINER (Delete Button Row)
      const rightDiv = document.createElement('div');
      rightDiv.style.display = 'flex';
      rightDiv.style.alignItems = 'center';
      rightDiv.style.gap = '12px';

      const del = document.createElement('span');
      del.innerHTML =
        '<img src="./delete.png" alt="Delete" style="width: 16px; height: 16px;">';
      del.className = 'delete-btn';
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.currentSection === 'office') {
          this.officeTasks = this.officeTasks.filter((t) => t.id !== task.id);
        } else {
          this.personalTasks = this.personalTasks.filter(
            (t) => t.id !== task.id
          );
        }
        if (this.currentPage > 1 && paginatedTasks.length === 1)
          this.currentPage--;
        this.saveTasks();
        this.renderTasks();
      });

      rightDiv.appendChild(del);

      // 3. ATTACH DIRECTLY TO LI (No more mainRow wrapper)
      li.appendChild(leftDiv);
      li.appendChild(rightDiv);

      this.taskList.appendChild(li);
    });
  }
}
const app = new TodoApp();
