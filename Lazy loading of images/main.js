'use strict';

const images = [...document.querySelectorAll('img[data-src]')];
const statusText = document.getElementById('status');
const manual = document.getElementById('manual');
let loaded = 0;

const updateStatus = () => {
    statusText.textContent = `Завантажено ${loaded} з ${images.length}`;
};


function loadImage(img) {

    if (!img.dataset.src || img.classList.contains('loading')) return;
    observer?.unobserve(img);
    img.classList.remove('error');
    img.classList.add('loading');
    const placeholder = img.src;

    img.onload = () => {
        img.classList.replace('loading', 'loaded');
        delete img.dataset.src;
        delete img.dataset.srcset;
        img.removeAttribute('tabindex');
        loaded++;
        updateStatus();
    };
    img.onerror = () => {
        img.classList.replace('loading', 'error');
        img.removeAttribute('srcset');
        img.src = placeholder;
        img.onload = img.onerror = null;
    };

    if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
}

const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) loadImage(entry.target);
        });
    }, { rootMargin: '100px 0px' })
    : null;

function startObserving() {
    images.filter((img) => img.dataset.src).forEach((img) => {
        observer ? observer.observe(img) : loadImage(img);
    });
}

images.forEach((img) => {
    const onAction = () => {
        if (manual.checked || img.classList.contains('error')) loadImage(img);
    };
    img.tabIndex = 0;
    img.addEventListener('click', onAction);
    img.addEventListener('keydown', (e) => { if (e.key === 'Enter') onAction(); });
});

manual.addEventListener('change', () => {
    document.body.classList.toggle('manual', manual.checked);
    manual.checked ? observer?.disconnect() : startObserving();
});
document.getElementById('load-all').addEventListener('click', () => images.forEach(loadImage));

updateStatus();
manual.checked = false;
startObserving();

/* Як покращити в майбутньому:
    розмиті мініатюри замість сірого фону (ефект blur-up);
    AVIF із запасним WebP JPEG через picture;
    власні файли замість picsum.photos;
    MutationObserver для фото, доданих на сторінку пізніше;
    для простих сторінок вистачить вбудованого loading="lazy";
    перші видимі фото краще вантажити одразу, без відкладення. */






