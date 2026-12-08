const grid = document.querySelector('[data-photo-grid]');
const dialog = document.querySelector('[data-lightbox]');
const lightboxImage = document.querySelector('[data-lightbox-image]');
const lightboxCount = document.querySelector('[data-lightbox-count]');
const closeButton = document.querySelector('[data-close]');
const previousButton = document.querySelector('[data-previous]');
const nextButton = document.querySelector('[data-next]');
let photos = [];
let looks = [];
let activeIndex = 0;
const whatsappNumber = '555591562653';

const photoPath = (filename, thumbnail = false) => {
    const directory = thumbnail ? 'thumbs/' : '';
    return `/content/brunamodas/assets/${directory}${encodeURIComponent(filename)}`;
};

const galleryImagePath = (filename) => {
    const webp = filename.replace(/\.jpg$/i, '.webp');
    return `/content/brunamodas/assets/${encodeURIComponent(webp)}`;
};

const renderGallery = () => {
    if (!grid) return;
    let globalIndex = 0;
    grid.innerHTML = looks.map((look) => {
        const cards = look.photos.map((filename, localIndex) => {
            const index = globalIndex++;
            const number = String(localIndex + 1).padStart(2, '0');
            return `
                <button class="photo-card" type="button" data-photo-index="${index}" aria-label="Ampliar fotografia ${number} do Look ${look.number}: ${look.title}">
                    <img src="${photoPath(filename, true)}" srcset="${photoPath(filename, true)} 360w, ${galleryImagePath(filename)} 720w" sizes="(min-width: 1100px) 24vw, (min-width: 700px) 31vw, 42vw" width="360" height="540" alt="Look ${look.number}, ${look.title} — fotografia ${number} da coleção Bruna Modas" loading="lazy" fetchpriority="low" decoding="async">
                    <span>${number}</span>
                </button>`;
        }).join('');
        const message = `Olá! Quero reservar uma peça do Look ${look.number} — ${look.title} da coleção Festas de final de ano da Bruna Modas.`;
        const reservationUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
        return `
            <section class="look-section" aria-labelledby="look-${look.number}-title">
                <header class="look-heading">
                    <div class="look-title-group">
                        <p class="look-number">Look ${look.number}</p>
                        <h3 id="look-${look.number}-title">${look.title}</h3>
                        <p class="look-photo-count">${look.photos.length} fotografias</p>
                    </div>
                </header>
                <div class="photo-grid">${cards}</div>
                <a class="reservation-link" href="${reservationUrl}" target="_blank" rel="noopener noreferrer" aria-label="Reservar peça do Look ${look.number}: ${look.title} pelo WhatsApp">
                    <span>Reservar peça</span><span aria-hidden="true">↗</span>
                </a>
            </section>`;
    }).join('');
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
        if (!Array.isArray(items.looks) || items.looks.length !== 5 || items.looks.some((look) => !Array.isArray(look.photos))) {
            throw new Error('A lista de fotos da coleção está incompleta.');
        }
        looks = items.looks;
        photos = looks.flatMap((look) => look.photos);
        if (photos.length !== 70 || photos.some((item) => typeof item !== 'string')) {
            throw new Error('A lista de fotos da coleção está incompleta.');
        }
        renderGallery();
    })
    .catch((error) => {
        if (grid) grid.innerHTML = `<p class="gallery-error" role="status">${error.message}</p>`;
    });
