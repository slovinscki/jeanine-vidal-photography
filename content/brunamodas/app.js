const grid = document.querySelector('[data-photo-grid]');
const dialog = document.querySelector('[data-lightbox]');
const lightboxImage = document.querySelector('[data-lightbox-image]');
const lightboxCount = document.querySelector('[data-lightbox-count]');
const closeButton = document.querySelector('[data-close]');
const previousButton = document.querySelector('[data-previous]');
const nextButton = document.querySelector('[data-next]');
let photos = [];
let activeIndex = 0;

const photoPath = (filename) => `/content/brunamodas/assets/${encodeURIComponent(filename)}`;

const renderGallery = () => {
    if (!grid) return;
    grid.innerHTML = photos.map((filename, index) => `
        <button class="photo-card" type="button" data-photo-index="${index}" aria-label="Ampliar fotografia ${index + 1}">
            <img src="${photoPath(filename)}" width="720" height="1080" alt="Fotografia ${index + 1} da coleção Festas de final de ano da Bruna Modas" loading="lazy" decoding="async">
            <span>${String(index + 1).padStart(2, '0')}</span>
        </button>`).join('');
    const count = document.querySelector('[data-photo-count]');
    if (count) count.textContent = `${photos.length} fotografias`;
};

const showPhoto = (index) => {
    activeIndex = (index + photos.length) % photos.length;
    const filename = photos[activeIndex];
    lightboxImage.src = photoPath(filename);
    lightboxImage.alt = `Fotografia ${activeIndex + 1} da coleção Festas de final de ano da Bruna Modas`;
    lightboxCount.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`;
};

grid?.addEventListener('click', (event) => {
    const card = event.target.closest('[data-photo-index]');
    if (!card || !dialog || !photos.length) return;
    showPhoto(Number(card.dataset.photoIndex));
    dialog.showModal();
});

closeButton?.addEventListener('click', () => dialog.close());
previousButton?.addEventListener('click', () => showPhoto(activeIndex - 1));
nextButton?.addEventListener('click', () => showPhoto(activeIndex + 1));

dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
});

dialog?.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') showPhoto(activeIndex - 1);
    if (event.key === 'ArrowRight') showPhoto(activeIndex + 1);
});

fetch('/content/brunamodas/photos.json')
    .then((response) => {
        if (!response.ok) throw new Error('Não foi possível carregar as fotos da coleção.');
        return response.json();
    })
    .then((items) => {
        if (!Array.isArray(items) || items.length !== 70 || items.some((item) => typeof item !== 'string')) {
            throw new Error('A lista de fotos da coleção está incompleta.');
        }
        photos = items;
        renderGallery();
    })
    .catch((error) => {
        if (grid) grid.innerHTML = `<p class="gallery-error" role="status">${error.message}</p>`;
    });
