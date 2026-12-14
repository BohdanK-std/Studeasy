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

