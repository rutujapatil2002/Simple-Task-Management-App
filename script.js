let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
      let theme = localStorage.getItem("theme") || "light";
      document.body.className = theme + "-mode";

      // Toast
      let toastTimer = null;
      function showToast(msg) {
        const t = document.getElementById("toast");
        t.innerText = msg;
        t.style.opacity = 1;
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => (t.style.opacity = 0), 2000);
      }

      function saveTasks() {
        localStorage.setItem("tasks", JSON.stringify(tasks));
        renderTasks();
      }

      // Render tasks
      function renderTasks() {
        const filter = document.getElementById("filterSelect").value;
        const inc = document.getElementById("incompleteTasks");
        const comp = document.getElementById("completedTasks");
        inc.innerHTML = "";
        comp.innerHTML = "";

        tasks.forEach((task, index) => {
          if (filter !== "all" && filter !== task.status) return;

          const div = document.createElement("div");
          div.className = "task-card";
          div.draggable = true;
          div.dataset.index = index;

          div.ondragstart = (e) => dragStart(e, index);
          div.ondragend = (e) => dragEnd(e);

          const title = escapeHtml(String(task.title || ""));
          const desc = escapeHtml(String(task.description || ""));

          div.innerHTML = `
            <div>
              <strong>${title}</strong><br>
              <small>${desc}</small>
            </div>
            <div class="mt-2 d-flex gap-2">
              <button type="button" class="icon-btn edit-btn" onclick="editTask(${index})" title="Edit"><i class="bi bi-pencil-square"></i></button>
              <button type="button" class="icon-btn delete-btn" onclick="deleteTask(${index})" title="Delete"><i class="bi bi-trash"></i></button>
            </div>
          `;

          if (task.status === "incomplete") inc.appendChild(div);
          else comp.appendChild(div);
        });

        // Update theme icon
        document.getElementById("themeIcon").className =
          theme === "light"
            ? "bi bi-moon-stars-fill"
            : "bi bi-sun-fill";
      }

      // Escape HTML
      function escapeHtml(text) {
        return text
          .replaceAll("&", "&amp;")
          .replaceAll("<", "&lt;")
          .replaceAll(">", "&gt;");
      }

      // Add task
      function addTask(title, description) {
        tasks.push({ title, description, status: "incomplete" });
        saveTasks();
        showToast("Task Added");
      }

      // Edit task
      function editTask(i) {
        const t = prompt("Edit Title", tasks[i].title);
        const d = prompt("Edit Description", tasks[i].description);
        if (t !== null) tasks[i].title = t;
        if (d !== null) tasks[i].description = d;
        saveTasks();
        showToast("Task Updated");
      }

      // Delete
      function deleteTask(i) {
        if (!confirm("Delete this task?")) return;
        tasks.splice(i, 1);
        saveTasks();
        showToast("Deleted");
      }

      // Drag logic
      function dragStart(e, i) {
        e.dataTransfer.setData("text/plain", String(i));
        e.dataTransfer.effectAllowed = "move";
        e.currentTarget.classList.add("dragging");
      }

      function dragEnd(e) {
        e.currentTarget.classList.remove("dragging");
        document
          .querySelectorAll(".drop-zone")
          .forEach((z) => z.classList.remove("drag-over"));
      }

      function allowDrop(e) {
        e.preventDefault();
      }

      function dragEnter(e) {
        e.preventDefault();
        e.currentTarget.classList.add("drag-over");
      }

      function dragLeave(e) {
        e.currentTarget.classList.remove("drag-over");
      }

      function dropHandler(e, status) {
        e.preventDefault();
        const i = parseInt(e.dataTransfer.getData("text/plain"));
        tasks[i].status = status;
        saveTasks();

        showToast(
          status === "completed"
            ? "Moved to Completed"
            : "Moved to Incomplete"
        );
      }

      // Add modal
      function openCreateModal() {
        const t = prompt("Task Title:");
        if (!t) return;
        const d = prompt("Task Description:");
        addTask(t, d);
      }

      // Theme toggle
      function toggleTheme() {
        theme = theme === "light" ? "dark" : "light";
        document.body.className = theme + "-mode";
        localStorage.setItem("theme", theme);

        document.getElementById("themeIcon").className =
          theme === "light"
            ? "bi bi-moon-stars-fill"
            : "bi bi-sun-fill";
      }

      renderTasks();
    