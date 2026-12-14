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

async function loadData() {
    try {
        const response = await fetch("data.json");
        if (!response.ok) {
            throw new Error("Помилка HTTP: " + response.status);
        }
        const data = await response.json();
        const container = document.querySelector("#subjects");
        const addButton = container.querySelector("button");

        for (const subject of data) {
            container.insertBefore(createSubjectCard(subject), addButton)
        }
    }
    catch (error) {
        console.error("Не вдалося завантажити дані: ", error);
    }
}

function createSubjectCard(subject) {
    const card = document.createElement("article");
    card.className = "subject";

    const header = document.createElement("header")

    const title = document.createElement("h3");
    title.textContent = subject.title;

    const countOfTasks = document.createElement("p")
    const countNotDone = subject.tasks.filter(task => !task.done).length;
    countOfTasks.textContent = ("Кількість завдань: " + countNotDone);

    const progress = document.createElement("progress");
    const totalTasks = subject.tasks.length;
    progress.value = totalTasks - countNotDone;
    progress.max = totalTasks;

    const tasksInCard = document.createElement("ul");
    for (const task of subject.tasks) {
        task = document.createElement("li");
        const label = document.createElement("label");
        const input = document.createElement("input");
    }

    card.append(header, progress);
    header.append(title, countOfTasks);

    return card;
}

loadData();



