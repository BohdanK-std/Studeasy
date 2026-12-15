const themeToggle = document.querySelector("#theme-toggle");
const savedTheme = localStorage.getItem("theme");
const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

let theme;
if (savedTheme !== null) {
    theme = savedTheme;
} else if (systemDark) {
    theme = "dark";
} else {
    theme = "light";
}

let allSubjects = [];
let allTasks = [];

document.documentElement.dataset.theme = theme;
themeToggle.checked = (theme === "dark");

themeToggle.addEventListener("change", () => {
    if (themeToggle.checked) {
        document.documentElement.dataset.theme = "dark";
        localStorage.setItem("theme", "dark");
    } else {
        document.documentElement.dataset.theme = "light";
        localStorage.setItem("theme", "light");
    }
})

const status = document.querySelector("#status");
const containerSubjects = document.querySelector("#subjects");
const containerTasks = document.querySelector("#taskList");
const addButton = containerSubjects.querySelector("button");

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
                hue: subject.hue
            }))
        );

        allTasks.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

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
    if (subject.hue !== undefined) {
        card.style.setProperty("--subject-hue", subject.hue);
        card.classList.add("has-color");
    }

    const header = document.createElement("header")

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
    let count = 0;
    for (const task of subject.tasks) {
        if (count >= 3) {
            break;
        }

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
        label.htmlFor = input.id;

        item.append(label, deadline, input);
        tasksInCard.append(item);
        count++;
    }

    card.append(header, progress, tasksInCard);
    header.append(title, countOfTasks);

    return card;
}

function createTaskItem(task) {
    const item = document.createElement("article");
    item.className = "task";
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

    for (const task of allTasks) {
        containerTasks.append(createTaskItem(task));
    }

    for (const subject of allSubjects) {
        containerSubjects.insertBefore(createSubjectCard(subject), addButton);
    }
}

if (document.querySelector("#subjects")) {
    loadData();
}



