
// Get saved tasks from browser Local Storage
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Give older tasks a default priority
tasks = tasks.map(function(task) {
    if (!task.priority) {
        task.priority = "Medium";
    }
    return task;
});

let currentFilter = "all";

// Save tasks in Local Storage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Get today's date in YYYY-MM-DD format
function getDateString(date) {
    let year = date.getFullYear();
    let month = String(date.getMonth() + 1).padStart(2, "0");
    let day = String(date.getDate()).padStart(2, "0");

    return year + "-" + month + "-" + day;
}

// Add a new task
function addTask() {

    let name = document.getElementById("taskName").value.trim();
    let date = document.getElementById("taskDate").value;
    let priority = document.getElementById("taskPriority").value;

    if (name === "" || date === "") {
        alert("Please enter task name and date!");
        return;
    }

    // Ask permission for browser notifications
    if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission();
    }

    let task = {
        id: Date.now(),
        name: name,
        date: date,
        priority: priority,
        completed: false,
        reminderSentFor: ""
    };

    tasks.push(task);

    saveTasks();

    document.getElementById("taskName").value = "";
    document.getElementById("taskDate").value = "";

    displayTasks();
}

// Filter tasks
function filterTasks(filter) {
    currentFilter = filter;
    displayTasks();
}

// Display tasks
function displayTasks() {

    let list = document.getElementById("taskList");
    let search = document.getElementById("searchTask").value.toLowerCase();

    list.innerHTML = "";

    let filteredTasks = tasks.filter(function(task) {

        let matchesSearch = task.name.toLowerCase().includes(search);

        let matchesFilter = true;

        if (currentFilter === "pending") {
            matchesFilter = !task.completed;
        }

        if (currentFilter === "completed") {
            matchesFilter = task.completed;
        }

        return matchesSearch && matchesFilter;
    });

    filteredTasks.forEach(function(task) {

        let li = document.createElement("li");

        let taskName = document.createElement("strong");
        taskName.textContent = task.name;

        let dueDate = document.createElement("p");
        dueDate.textContent = "Due Date: " + task.date;

        let priority = document.createElement("p");
        priority.textContent = "Priority: " + (task.priority || "Medium");

        let status = document.createElement("p");

        let today = getDateString(new Date());

        if (!task.completed && task.date < today) {
            status.textContent = "Status: Overdue";
        } else {
            status.textContent = task.completed
                ? "Status: Completed"
                : "Status: Pending";
        }

        let completeBtn = document.createElement("button");

        completeBtn.textContent = task.completed
            ? "Mark Pending"
            : "Mark Complete";

        completeBtn.onclick = function() {

            task.completed = !task.completed;

            saveTasks();
            displayTasks();
        };

        let deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";

        deleteBtn.onclick = function() {

            tasks = tasks.filter(function(t) {
                return t.id !== task.id;
            });

            saveTasks();
            displayTasks();
        };

        li.appendChild(taskName);
        li.appendChild(dueDate);
        li.appendChild(priority);
        li.appendChild(status);
        li.appendChild(completeBtn);
        li.appendChild(deleteBtn);

        list.appendChild(li);
    });

    let emptyMessage = document.getElementById("emptyMessage");

    if (filteredTasks.length === 0) {
        emptyMessage.textContent = "No tasks found. Add a new study task!";
    } else {
        emptyMessage.textContent = "";
    }

    updateDashboard();
}

// Update dashboard
function updateDashboard() {

    let total = tasks.length;

    let completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    let pending = total - completed;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("completedTasks").textContent = completed;

    let progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("progressPercentage").textContent =
        progress + "%";

    document.getElementById("progressBar").value = progress;
}

// Check for tasks due tomorrow
function checkReminders() {

    if (!("Notification" in window)) {
        return;
    }

    if (Notification.permission !== "granted") {
        return;
    }

    let tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    let tomorrowDate = getDateString(tomorrow);

    tasks.forEach(function(task) {

        if (
            !task.completed &&
            task.date === tomorrowDate &&
            task.reminderSentFor !== task.date
        ) {

            new Notification("Student Study Planner Reminder", {
                body: "Your task '" + task.name +
                    "' is due tomorrow. Priority: " +
                    (task.priority || "Medium") +
                    ". Please complete it on time!"
            });

            task.reminderSentFor = task.date;
            saveTasks();
        }
    });
}

// Load tasks when website opens
displayTasks();

// Check reminders when website opens
checkReminders();

// Check reminders every one minute while website is open
setInterval(checkReminders, 60000);
