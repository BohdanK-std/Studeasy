const themeToggle = document.querySelector("#theme-toggle");
const savedTheme = localStorage.getItem("theme");
const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

let theme;
if (savedTheme !== null) {
    theme = savedTheme;
}
else if (systemDark) {
    theme = "dark";
}
else {
    theme = "light";
}

document.documentElement.dataset.theme = theme;
themeToggle.checked = (theme === "dark");

themeToggle.addEventListener("change", () => {
    if (themeToggle.checked) {
        document.documentElement.dataset.theme = "dark";
        localStorage.setItem("theme", "dark");
    }
    else {
        document.documentElement.dataset.theme = "light";
        localStorage.setItem("theme", "light");
    }
})

let allSubjects = [];
let allTasks = [];

const status = document.querySelector("#status");
const containerSubjects = document.querySelector("#subjects");
const containerTasks = document.querySelector("#taskList");
const addButton = containerSubjects ? containerSubjects.querySelector("button") : null;
const kindFilters = document.querySelector("#kind-filter");
const categoryFilters = document.querySelector("#category-filter");
const search = document.querySelector("#search");

async function loadData() {
    addButton.hidden = true;

    status.textContent = "Завантаження...";

    try {
        const response = await fetch("data.json");
        if (!response.ok) {
            throw new Error("Помилка HTTP: " + response.status);
        }
        const data = await response.json();
        allSubjects = data;

        allTasks = data.flatMap(subject =>
            subject.tasks.map(task => ({
                ...task,
                subjectId: subject.id,
                subjectTitle: subject.title,
                subjectKind: subject.kind,
                hue: subject.hue
            }))
        );

        allTasks.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

        addFilterOptions();
        render();

        status.textContent = "";
        addButton.hidden = false;
    }
    catch (error) {
        console.error(error);
        status.textContent = "Не вдалося завантажити дані!";
    }
}

function createSubjectCard(subject) {
    const card = document.createElement("article");
    card.className = "subject";
    card.dataset.subjectId = subject.id;

    if (subject.hue !== undefined) {
        card.style.setProperty("--subject-hue", subject.hue);
        card.classList.add("has-color");
    }

    const header = document.createElement("header");
    const title = document.createElement("h3");
    title.textContent = subject.title;

    const countOfTasks = document.createElement("p")
    const countNotDone = subject.tasks.filter(task => !task.done).length;
    const progress = document.createElement("progress");
    const totalTasks = subject.tasks.length;
    countOfTasks.textContent = ("Кількість завдань: " + countNotDone + " з " + totalTasks);
    progress.value = totalTasks - countNotDone;
    progress.max = totalTasks;

    const tasksInCard = document.createElement("ul");

    card.append(header, progress);
    header.append(title, countOfTasks);

    const urgentTasks = subject.tasks
        .filter(task => !task.done)
        .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
        .slice(0, 3);

    if (urgentTasks.length === 0) {
        const doneMessage = document.createElement("p");
        doneMessage.className = "done-message"
        doneMessage.textContent = "Усі завдання виконано";
        card.append(doneMessage);
    }
    else {
        for (const task of urgentTasks) {
            const item = document.createElement("li");
            const label = document.createElement("label");

            const deadline = document.createElement("p");
            const daysLeft = getDaysLeft(task.deadline);
            deadline.textContent = getDay(task.deadline);
            if (daysLeft < 0) {
                deadline.classList.add("overdue");
            }
            else if (daysLeft === 0) {
                deadline.classList.add("today");
            }

            const input = document.createElement("input");

            label.textContent = task.title;
            input.id = "task-" + subject.id + "-" + task.id;
            input.type = "checkbox";
            input.checked = task.done;
            input.dataset.taskId = task.id;
            label.htmlFor = input.id;

            item.append(label, deadline, input);
            tasksInCard.append(item);
        }
        card.append(tasksInCard)
    }

    return card;
}

function createTaskItem(task) {
    const item = document.createElement("article");
    item.className = "task";
    item.dataset.subjectId = task.subjectId;
    item.dataset.taskId = task.id;

    if (task.hue !== undefined) {
        item.style.setProperty("--subject-hue", task.hue);
        item.classList.add("has-color");
    }

    const header = document.createElement("header");
    const label = document.createElement("label");
    const deadline = document.createElement("p");
    const input = document.createElement("input");

    label.textContent = task.title;
    input.id = "task-" + task.subjectId + "-" + task.id;
    input.type = "checkbox";
    input.checked = task.done;
    input.dataset.taskId = task.id;
    label.htmlFor = input.id;

    const daysLeft = getDaysLeft(task.deadline);
    deadline.textContent = getDay(task.deadline);
    if (daysLeft < 0) {
        deadline.classList.add("overdue");
    }
    else if (daysLeft === 0) {
        deadline.classList.add("today");
    }

    item.append(header, label, deadline, input);

    return item;
}

function getDay(deadline) {
    const date = new Date(deadline);
    /* ДОРОБИТИ ПОТІМ
    const day = date.toLocaleDateString("uk-UA", { weekday: "short" });
    return day.charAt(0).toUpperCase() + day.slice(1);
    */
    return date.toLocaleDateString("uk-UA", { day: "numeric", month: "short" });
}

function getDaysLeft(deadline) {
    const deadlineDate = new Date(deadline);
    const today = new Date();
    const difference = deadlineDate - today;
    return Math.ceil(difference / (1000 * 60 * 60 * 24))
}

function render() {
    containerTasks.replaceChildren()
    for (const subject of containerSubjects.querySelectorAll(".subject")) {
        subject.remove();
    }

    const visibleTasks = allTasks.filter(task => matches(task));
    const visibleSubjectIds = new Set(visibleTasks.map(task => task.subjectId));
    const visibleSubjects = allSubjects.filter(subject => visibleSubjectIds.has(subject.id));
    const tasksToShow = visibleTasks.filter(task => !task.done);

    for (const task of tasksToShow) {
        containerTasks.append(createTaskItem(task));
    }

    for (const subject of visibleSubjects) {
        containerSubjects.insertBefore(createSubjectCard(subject), addButton);
    }
}

function toggleTask(input, subjectId) {
    const taskId = Number(input.dataset.taskId);
    const subjId = Number(subjectId);

    const subject = allSubjects.find(s => s.id === subjId);
    const task = subject.tasks.find(t => t.id === taskId);
    task.done = input.checked;

    const flat = allTasks.find(t => t.subjectId === subjId && t.id === taskId);
    flat.done = input.checked;

    render();
}

function addFilterOptions() {
    const kinds = [...new Set(allSubjects.map(subject => subject.kind))];
    const categories = [...new Set(allTasks.map(task => task.category))];
    for (const kind of kinds) {
        const option = document.createElement("option");
        option.value = kind;
        option.textContent = kind;
        kindFilters.append(option);
    }
    for (const category of categories) {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categoryFilters.append(option);
    }
}

function matches(task) {
    const query = search.value.trim().toLowerCase();
    const kindOk = kindFilters.value === "all" || task.subjectKind === kindFilters.value;
    const categoryOk = categoryFilters.value === "all" || task.category === categoryFilters.value;
    const textOk = task.title.toLowerCase().includes(query) || task.subjectTitle.toLowerCase().includes(query);
    return kindOk && categoryOk && textOk;
}

if (document.querySelector("#subjects")) {
    loadData();
}

if (search && categoryFilters && kindFilters) {
    search.addEventListener("input", render);
    categoryFilters.addEventListener("change", render);
    kindFilters.addEventListener("change", render);
}

if (containerSubjects) {
    containerSubjects.addEventListener("click", (event) => {
        const card = event.target.closest(".subject");
        if (!card) return;
    });

    containerSubjects.addEventListener("change", (event) => {
        const input = event.target;
        if (!input.matches('input[type="checkbox"]')) return;
        const card = input.closest(".subject");
        if (!card) return;
        toggleTask(input, card.dataset.subjectId);
    });
}

if (containerTasks) {
    containerTasks.addEventListener("change", (event) => {
        const input = event.target;
        if (!input.matches('input[type="checkbox"]')) return;
        const row = input.closest(".task");
        if (!row) return;
        toggleTask(input, row.dataset.subjectId);
    });
}



