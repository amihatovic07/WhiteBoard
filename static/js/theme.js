const themeBtn = document.querySelector(".theme-toggle");
const themeBtnIcon = document.querySelector(".theme-toggle__icon");

// using theme variable from script in main.html
function updateThemeButton(theme) {
    if (theme === "light") {
        themeBtn.setAttribute("aria-pressed", "true");
        themeBtnIcon.textContent = "☾";
    }
    else {
        themeBtn.setAttribute("aria-pressed", "false");
        themeBtnIcon.textContent = "☀";
    }
}

updateThemeButton(theme);

themeBtn.addEventListener("click",() => {
    const newTheme = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = newTheme;
    localStorage.setItem("theme", newTheme);
    theme = newTheme;
    updateThemeButton(theme);
});