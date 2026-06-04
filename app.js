(function () {
  "use strict";

  var STORAGE_KEY = "todos";

  var state = {
    todos: loadTodos(),
    filter: "all",
  };

  var els = {
    form: document.getElementById("new-todo-form"),
    input: document.getElementById("new-todo-input"),
    toggleAll: document.getElementById("toggle-all"),
    list: document.getElementById("todo-list"),
    emptyState: document.getElementById("empty-state"),
    footer: document.getElementById("footer"),
    count: document.getElementById("count"),
    filters: document.getElementById("filters"),
    clearCompleted: document.getElementById("clear-completed"),
  };

  // --- Persistence ---
  function loadTodos() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveTodos() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.todos));
    } catch (e) {
      /* Silently degrade when localStorage is unavailable */
    }
  }

  // --- Actions ---
  function addTodo(text) {
    var trimmed = text.trim();
    if (!trimmed) return;
    state.todos.push({
      id: String(Date.now()) + Math.random().toString(16).slice(2),
      text: trimmed,
      completed: false,
      createdAt: Date.now(),
    });
    saveTodos();
    render();
  }

  function toggleTodo(id) {
    state.todos.forEach(function (t) {
      if (t.id === id) t.completed = !t.completed;
    });
    saveTodos();
    render();
  }

  function editTodo(id, text) {
    var trimmed = text.trim();
    if (!trimmed) {
      deleteTodo(id);
      return;
    }
    state.todos.forEach(function (t) {
      if (t.id === id) t.text = trimmed;
    });
    saveTodos();
    render();
  }

  function deleteTodo(id) {
    state.todos = state.todos.filter(function (t) {
      return t.id !== id;
    });
    saveTodos();
    render();
  }

  function clearCompleted() {
    state.todos = state.todos.filter(function (t) {
      return !t.completed;
    });
    saveTodos();
    render();
  }

  function setFilter(filter) {
    state.filter = filter;
    render();
  }

  function toggleAll() {
    var allDone = state.todos.length > 0 && state.todos.every(function (t) {
      return t.completed;
    });
    state.todos.forEach(function (t) {
      t.completed = !allDone;
    });
    saveTodos();
    render();
  }

  function getVisibleTodos() {
    if (state.filter === "active") {
      return state.todos.filter(function (t) {
        return !t.completed;
      });
    }
    if (state.filter === "completed") {
      return state.todos.filter(function (t) {
        return t.completed;
      });
    }
    return state.todos;
  }

  // --- Rendering ---
  function render() {
    var visible = getVisibleTodos();
    var total = state.todos.length;

    els.list.innerHTML = "";
    visible.forEach(function (todo) {
      els.list.appendChild(createItem(todo));
    });

    var hasTodos = total > 0;
    els.footer.hidden = !hasTodos;

    // Empty state: no todos at all, or nothing matches the current filter
    if (!hasTodos) {
      els.emptyState.hidden = false;
      els.emptyState.textContent = "No todos yet. Add one to get started.";
    } else if (visible.length === 0) {
      els.emptyState.hidden = false;
      els.emptyState.textContent =
        state.filter === "completed" ? "No completed todos yet." : "No active todos.";
    } else {
      els.emptyState.hidden = true;
    }

    var remaining = state.todos.filter(function (t) {
      return !t.completed;
    }).length;
    els.count.textContent = remaining + (remaining === 1 ? " item left" : " items left");

    var allDone = hasTodos && remaining === 0;
    els.toggleAll.classList.toggle("is-active", allDone);

    Array.prototype.forEach.call(
      els.filters.querySelectorAll(".filter"),
      function (btn) {
        btn.classList.toggle("is-active", btn.dataset.filter === state.filter);
      }
    );
  }

  function createItem(todo) {
    var li = document.createElement("li");
    li.className = "todo-item" + (todo.completed ? " is-completed" : "");
    li.dataset.id = todo.id;

    var check = document.createElement("button");
    check.type = "button";
    check.className = "todo-item__check";
    check.setAttribute("aria-label", todo.completed ? "Mark as active" : "Mark as completed");
    check.addEventListener("click", function () {
      toggleTodo(todo.id);
    });

    var text = document.createElement("span");
    text.className = "todo-item__text";
    text.textContent = todo.text;
    text.title = "Double-click to edit";
    text.addEventListener("dblclick", function () {
      startEdit(li, todo);
    });

    var del = document.createElement("button");
    del.type = "button";
    del.className = "todo-item__delete";
    del.innerHTML = "&times;";
    del.setAttribute("aria-label", "Delete");
    del.addEventListener("click", function () {
      deleteTodo(todo.id);
    });

    li.appendChild(check);
    li.appendChild(text);
    li.appendChild(del);
    return li;
  }

  function startEdit(li, todo) {
    var input = document.createElement("input");
    input.type = "text";
    input.className = "todo-item__edit";
    input.value = todo.text;
    input.maxLength = 200;

    var textEl = li.querySelector(".todo-item__text");
    li.replaceChild(input, textEl);
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);

    var finished = false;
    function commit() {
      if (finished) return;
      finished = true;
      editTodo(todo.id, input.value);
    }
    function cancel() {
      if (finished) return;
      finished = true;
      render();
    }

    input.addEventListener("blur", commit);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        commit();
      } else if (e.key === "Escape") {
        e.preventDefault();
        cancel();
      }
    });
  }

  // --- Event bindings ---
  els.form.addEventListener("submit", function (e) {
    e.preventDefault();
    addTodo(els.input.value);
    els.input.value = "";
    els.input.focus();
  });

  els.toggleAll.addEventListener("click", toggleAll);

  els.clearCompleted.addEventListener("click", clearCompleted);

  els.filters.addEventListener("click", function (e) {
    var btn = e.target.closest(".filter");
    if (btn) setFilter(btn.dataset.filter);
  });

  render();
})();
