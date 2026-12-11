const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.getElementById('site-nav');

function setMenuOpen(isOpen) {
    siteNav.classList.toggle('site-nav--open', isOpen);
    navToggle.setAttribute('aria-expanded', isOpen);
}

navToggle.addEventListener('click', ()=> {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!isOpen);

})

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navToggle.getAttribute('aria-expanded') === 'true') { 
        setMenuOpen(false);
        navToggle.focus();   
    }
});
