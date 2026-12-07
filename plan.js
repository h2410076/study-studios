const notebookColors = [
    "#F2D58A", // Pastel yellow
    "#A9C8E8", // Pastel blue
    "#F2C6BD", // Pastel red
    "#B5D3A8", // Pastel green
    "#D3B5DE", // Pastel purple
    "#E9BD91"  // Pastel orange
];

const hoverColors = [
    "#E6C36F", // Yellow hover
    "#8FB5DC", // Blue hover
    "#E5A99E", // Red hover
    "#9FC493", // Green hover
    "#C2A0D2", // Purple hover
    "#DDA879"  // Orange hover
];

let tasks = [];
let projects = [];
let currentUser = null;

async function initialisePlan(){
    document.getElementById("new-task").addEventListener("click", createTask);
    document.getElementById("new-project").addEventListener("click", createProject);

    const {data, error} = await supabaseClient.auth.getUser();

    if (error || !data.user) {
        console.error("User not authenticated.");
        return;
    }

    currentUser = data.user;

    await loadPlans();
}

async function loadPlans(){
    const [taskResult, projectResult] = await Promise.all([
        supabaseClient
            .from("tasks")
            .select("*")
            .eq("user_id", currentUser.id)
            .order("due_date", {ascending: true}),
        supabaseClient
            .from("projects")
            .select("*")
            .eq("user_id", currentUser.id)
            .order("due_date", {ascending: true})
    ]);

    //Error handling.
    if (taskResult.error) {
        console.error("Error loading tasks:", taskResult.error);
        alert("Could not load tasks.");
        return;
    }

    if (projectResult.error) {
        console.error("Error loading projects:", projectResult.error);
        alert("Could not load projects.");
        return;
    }

    tasks = taskResult.data;
    projects = projectResult.data;

    displayTasks();
    displayProjects();
}

/*
async function createTask() {
    const title = prompt("What do you need to do?");

    if (title === null || title.trim() === "") {
        return;
    }

    const dateInput = prompt(
        "When is it due? (YYYY-MM-DD)\nLeave blank if there is no deadline."
    );

    if (dateInput === null) {
        return;
    }

    const dueDate = dateInput.trim() || null;

    // Validate date format
    if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
        alert("Please enter the date in YYYY-MM-DD format.");
        return;
    }

    const {data, error} = await supabaseClient
        .from("tasks")
        .insert({
            user_id: currentUser.id,
            title: title.trim(),
            due_date: dueDate,
            completed: false,
            project_id: null
        })
        .select()
        .single();

    //error handling
    if (error) {
        console.error("Error creating task:", error);
        alert("Could not create task. Please try again.");
        return;
    }

    tasks.push(data);
    displayTasks();
    displayProjects();
}
*/


async function createTask() {
    const result = await openPopup({
        title: "Create a new task",
        message: "A little progress goes a long way!",
        confirmText: "Create task",
        fields: [
            {
                name: "title",
                label: "Task name",
                type: "text",
                placeholder: "What do you need to do?",
                required: true
            },
            {
                name: "dueDate",
                label: "Due date",
                type: "date"
            },
            {
                name: "projectId",
                label: "Assign to project",
                type: "select",
                options: [
                    {value: "", label: "No project"},
                    ...projects.map(project => ({
                        value: project.id,
                        label: project.title
                    }))
                ]
            }
        ]
    });
    if (!result) return;
    const {data, error} = await supabaseClient
        .from("tasks")
        .insert({
            user_id: currentUser.id,
            title: result.title,
            due_date: result.dueDate || null,
            completed: false,
            project_id: result.projectId || null
        })
        .select()
        .single();
    if (error) {
        console.error("Error creating task:", error);
        alert("Could not create task. Please try again.");
        return;
    }
    tasks.push(data);
    displayTasks();
    displayProjects();
}


async function createProject() {
    const colour = notebookColors[projects.length % notebookColors.length];
    const result = await openPopup({
        title: "Create a new project",
        message: "Every big achievement starts with a little plan!",
        confirmText: "Create project",
        fields: [
            {
                name: "title",
                label: "Project name",
                type: "text",
                placeholder: "Give your project a name...",
                required: true
            },
            {
                name: "description",
                label: "Description",
                type: "textarea",
                placeholder: "What is this project about?"
            },
            {
                name: "dueDate",
                label: "Due date",
                type: "date"
            },
            {
                name: "color",
                label: "Project colour",
                type: "color",
                value: colour
            }
        ]
    });

    if (!result) return;
    const { data, error } = await supabaseClient
        .from("projects")
        .insert({
            user_id: currentUser.id,
            title: result.title,
            description: result.description || "",
            due_date: result.dueDate || null,
            completed: false,
            color: result.color || colour
        })
        .select()
        .single();
    if (error) {
        console.error("Error creating project:", error);
        alert("Could not create project. Please try again.");
        return;
    }
    projects.push(data);
    displayProjects();
    displayTasks();
}

function sortByDueDate(items) {
    return [...items].sort((a, b) => {
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return new Date(a.due_date) - new Date(b.due_date);
    });
}

async function displayTasks(){
    const container = document.getElementById("task-list");
    container.innerHTML = "";

    if (tasks.length === 0) {
        container.textContent = "No tasks yet. Add something to get started!";
        return;
    }

    sortByDueDate(tasks).forEach(task => {

        const card = document.createElement("div");
        card.className = "task-card";

        const assignedProject = projects.find(project => {
        return project.id === task.project_id;
        });
        card.style.backgroundColor = assignedProject
        ? assignedProject.color
        : "#FAF7F0";

        // Task checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.className = "task-checkbox";

        checkbox.addEventListener("change", () => {
            updateTask(task.id, {
                completed: checkbox.checked
            });
        });

        // Task title
        const title = document.createElement("span");
        title.className = "task-title";
        title.textContent = task.title;

        if (task.completed) {
            title.style.textDecoration = "line-through";
            title.style.opacity = "0.5";
        }

        // Due date
        const date = document.createElement("span");
        date.className = "task-date";

        if (task.due_date) {
            date.textContent = new Date(
                task.due_date + "T00:00:00"
            ).toLocaleDateString("en-SG");
        } else {
            date.textContent = "No due date";
        }

        // Project assignment
        const projectSelect = document.createElement("select");
        projectSelect.className = "task-project";

        const noProject = document.createElement("option");
        noProject.value = "";
        noProject.textContent = "No project";
        projectSelect.appendChild(noProject);

        projects.forEach(project => {

            const option = document.createElement("option");
            option.value = project.id;
            option.textContent = project.title;

            projectSelect.appendChild(option);

        });

        projectSelect.value = task.project_id || "";

        projectSelect.addEventListener("change", () => {

            updateTask(task.id, {
                project_id: projectSelect.value || null
            });

        });

        // Edit button
        const editButton = document.createElement("button");
        editButton.className = "edit-plan";
        editButton.textContent = "Edit";

        editButton.onclick = () => editTask(task.id);

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-plan";
        deleteButton.textContent = "×";
        deleteButton.title = "Delete task";

        deleteButton.onclick = () => deleteTask(task.id);

        // Assemble card
        card.appendChild(checkbox);
        card.appendChild(title);
        card.appendChild(date);
        card.appendChild(projectSelect);
        card.appendChild(editButton);
        card.appendChild(deleteButton);

        container.appendChild(card);

    });
}


async function displayProjects() {

    const container = document.getElementById("project-list");
    container.innerHTML = "";

    if (projects.length === 0) {
        container.textContent = "No projects yet. Create one to get started!";
        return;
    }

    sortByDueDate(projects).forEach(project => {

        const card = document.createElement("div");
        card.className = "project-card";
        card.style.backgroundColor = project.color || "#A9C8E8";

        // Top row
        const topRow = document.createElement("div");
        topRow.className = "project-top-row";

        // Left side: checkbox and title
        const projectInfo = document.createElement("div");
        projectInfo.className = "project-info";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = project.completed;
        checkbox.className = "project-checkbox";

        checkbox.addEventListener("change", () => {
            updateProject(project.id, {
                completed: checkbox.checked
            });
        });

        const title = document.createElement("h3");
        title.className = "project-title";
        title.textContent = project.title;

        if (project.completed) {
            title.style.textDecoration = "line-through";
            title.style.opacity = "0.5";
        }

        projectInfo.appendChild(checkbox);
        projectInfo.appendChild(title);

        // Right side: edit and delete buttons
        const buttons = document.createElement("div");
        buttons.className = "project-buttons";

        const editButton = document.createElement("button");
        editButton.className = "edit-plan";
        editButton.textContent = "Edit";
        editButton.onclick = () => editProject(project.id);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-plan";
        deleteButton.textContent = "×";
        deleteButton.title = "Delete project";
        deleteButton.onclick = () => deleteProject(project.id);

        buttons.appendChild(editButton);
        buttons.appendChild(deleteButton);

        topRow.appendChild(projectInfo);
        topRow.appendChild(buttons);

        // Description
        const description = document.createElement("p");
        description.className = "project-description";
        description.textContent = project.description || "No description.";

        // Bottom row: date and progress
        const bottomRow = document.createElement("div");
        bottomRow.className = "project-bottom-row";

        const date = document.createElement("span");
        date.className = "project-date";

        if (project.due_date) {
            date.textContent = new Date(
                project.due_date + "T00:00:00"
            ).toLocaleDateString("en-SG");
        } else {
            date.textContent = "No due date";
        }

        const projectTasks = tasks.filter(task => {
            return task.project_id === project.id;
        });

        const completedTasks = projectTasks.filter(task => {
            return task.completed;
        });

        const progress = document.createElement("span");
        progress.className = "project-progress";
        progress.textContent =
            `${completedTasks.length}/${projectTasks.length} tasks completed`;

        bottomRow.appendChild(date);
        bottomRow.appendChild(progress);

        // Assemble card
        card.appendChild(topRow);
        card.appendChild(description);
        card.appendChild(bottomRow);

        container.appendChild(card);

    });
}

async function updateTask(id, updates) {

    const {data, error} = await supabaseClient
        .from("tasks")
        .update(updates)
        .eq("id", id)
        .eq("user_id", currentUser.id)
        .select()
        .single();

    if (error || !data) {
        console.error("Error updating task:", error);
        alert("Could not update task.");
        await loadPlans();
        return;
    }

    const index = tasks.findIndex(t => t.id === id);

    if (index !== -1) {
        tasks[index] = data;
    }

    displayTasks();
    displayProjects();
}

async function updateProject(id, updates) {

    const {data, error} = await supabaseClient
        .from("projects")
        .update(updates)
        .eq("id", id)
        .eq("user_id", currentUser.id)
        .select()
        .single();

    if (error || !data) {
        console.error("Error updating project:", error);
        alert("Could not update project.");
        await loadPlans();
        return;
    }

    const index = projects.findIndex(p => p.id === id);

    if (index !== -1) {
        projects[index] = data;
    }

    displayProjects();
    displayTasks();
}


async function editTask(id) {
    const task = tasks.find(t => t.id === id);

    if (!task) return;

    const result = await openPopup({
        title: "Edit task",
        message: "Make a little adjustment to your plans!",
        confirmText: "Save changes",
        fields: [
            {
                name: "title",
                label: "Task name",
                type: "text",
                value: task.title,
                placeholder: "What do you need to do?",
                required: true
            },
            {
                name: "dueDate",
                label: "Due date",
                type: "date",
                value: task.due_date || ""
            },
            {
                name: "projectId",
                label: "Assign to project",
                type: "select",
                value: task.project_id || "",
                options: [
                    {value: "", label: "No project"},
                    ...projects.map(project => ({
                        value: project.id,
                        label: project.title
                    }))
                ]
            }
        ]
    });

    if (!result) return;

    await updateTask(id, {
        title: result.title,
        due_date: result.dueDate || null,
        project_id: result.projectId || null
    });
}


/*
async function editTask(id) {

    const task = tasks.find(t => t.id === id);

    if (!task) {
        return;
    }

    const newTitle = prompt("Edit task title:", task.title);

    if (newTitle === null || newTitle.trim() === "") {
        return;
    }

    const newDate = prompt(
        "Edit due date (YYYY-MM-DD):",
        task.due_date || ""
    );

    if (newDate === null) {
        return;
    }

    const dueDate = newDate.trim() || null;

    if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
        alert("Please enter the date in YYYY-MM-DD format.");
        return;
    }

    await updateTask(id, {
        title: newTitle.trim(),
        due_date: dueDate
    });
}
*/


async function editProject(id) {
    const project = projects.find(p => p.id === id);

    if (!project) return;

    const result = await openPopup({
        title: "Edit project",
        message: "Every great project deserves a little refinement!",
        confirmText: "Save changes",
        fields: [
            {
                name: "title",
                label: "Project name",
                type: "text",
                value: project.title,
                placeholder: "Give your project a name...",
                required: true
            },
            {
                name: "description",
                label: "Description",
                type: "textarea",
                value: project.description || "",
                placeholder: "What is this project about?"
            },
            {
                name: "dueDate",
                label: "Due date",
                type: "date",
                value: project.due_date || ""
            },
            {
                name: "color",
                label: "Project colour",
                type: "color",
                value: project.color || "#A9C8E8"
            }
        ]
    });

    if (!result) return;

    await updateProject(id, {
        title: result.title,
        description: result.description || "",
        due_date: result.dueDate || null,
        color: result.color || project.color
    });
}


/*
async function editProject(id) {

    const project = projects.find(p => p.id === id);

    if (!project) {
        return;
    }

    const newTitle = prompt("Edit project title:", project.title);

    if (newTitle === null || newTitle.trim() === "") {
        return;
    }

    const newDescription = prompt(
        "Edit project description:",
        project.description || ""
    );

    if (newDescription === null) {
        return;
    }

    const newDate = prompt(
        "Edit due date (YYYY-MM-DD):",
        project.due_date || ""
    );

    if (newDate === null) {
        return;
    }

    const dueDate = newDate.trim() || null;

    if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
        alert("Please enter the date in YYYY-MM-DD format.");
        return;
    }

    await updateProject(id, {
        title: newTitle.trim(),
        description: newDescription.trim(),
        due_date: dueDate
    });
}
*/

async function deleteTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) {return;}
    const confirmed = confirm(`Are you sure you want to delete "${task.title}"?`);
    if (!confirmed) {return;}
    const {data, error} = await supabaseClient
        .from("tasks")
        .delete()
        .eq("id", id)
        .eq("user_id", currentUser.id)
        .select()
        .single();

    if (error || !data) {
        console.error("Error deleting task:", error);
        alert("Could not delete task.");
        return;
    }

    tasks = tasks.filter(t => t.id !== id);
    displayTasks();
    displayProjects();
}

async function deleteProject(id) {
    const project = projects.find(p => p.id === id);
    if (!project) {
        return;
    }
    const confirmed = confirm(
        `Are you sure you want to delete "${project.title}"?`
    );
    if (!confirmed) {
        return;
    }
    const {data, error} = await supabaseClient
        .from("projects")
        .delete()
        .eq("id", id)
        .eq("user_id", currentUser.id)
        .select()
        .single();
    if (error || !data) {
        console.error("Error deleting project:", error);
        alert("Could not delete project.");
        return;
    }
    projects = projects.filter(p => p.id !== id);
    tasks.forEach(task => {
        if (task.project_id === id) {
            task.project_id = null;
        }
    });
    displayProjects();
    displayTasks();
}

initialisePlan()