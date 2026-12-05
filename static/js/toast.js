function showToast(message, type = "info") {
    const toastRegion = document.querySelector(".toast-region");
    const toast = document.createElement("div");
    toast.classList.add('toast', `toast--${type}`);
    toast.textContent = message;
    toastRegion.append(toast);

    setTimeout(() => {
        toast.classList.add('toast--leaving');
        
        toast.addEventListener("animationend", () => {
            toast.remove();
        });
    }, 2500);


}