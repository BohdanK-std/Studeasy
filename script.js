const themeToggle = document.querySelector("#theme-toggle")

themeToggle.addEventListener("change", () => {
    if (themeToggle.checked){
        document.documentElement.dataset.theme = "dark"
    }
    else{
       document.documentElement.dataset.theme = "light" 
    }
})

