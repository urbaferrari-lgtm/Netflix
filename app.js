document.addEventListener('DOMContentLoaded', () => {
    
    const TMDB_READ_ACCESS_TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIwYWQ2ZmZiNWViMTI5MDU3NDBlZGZhMjk0ZWIwMGViYyIsIm5iZiI6MTc4MjMwNzc1My4yODYsInN1YiI6IjZhM2JkYmE5YzE0MzQ4MzJjNzdkMjBmYiIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.aBhp61HDL-WuPoygnKUJswMdO7_p6A8x3fVvhDzM7D0'; 
    const BASE_URL = 'https://api.themoviedb.org/3';
    const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

    const options = {
        method: 'GET',
        headers: {
            accept: 'application/json',
            Authorization: `Bearer ${TMDB_READ_ACCESS_TOKEN}`
        }
    };

    const loginForm = document.getElementById('loginForm');
    const heroSection = document.getElementById('heroSection');
    const authBox = document.getElementById('authBox');
    const searchBox = document.getElementById('searchBox');
    const mainContent = document.getElementById('mainContent');
    const sliderContainer = document.getElementById('movieSlider');
    const searchInput = document.getElementById('movieSearch');
    const sectionTitle = document.getElementById('sectionTitle');
    
    const videoModal = document.getElementById('videoModal');
    const closeModal = document.getElementById('closeModal');
    const trailerPlayer = document.getElementById('trailerPlayer');

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        heroSection.style.height = '35vh';
        authBox.style.display = 'none';
        searchBox.style.display = 'block';
        mainContent.style.display = 'block';
        fetchMovies(`${BASE_URL}/trending/movie/day`);
    });

    async function fetchMovies(url, isSearch = false) {
        try {
            const response = await fetch(url, options);
            const data = await response.json();
            const movies = data.results;

            sliderContainer.innerHTML = '';

            if (movies.length === 0) {
                sliderContainer.innerHTML = `<p style="padding: 20px;">No movies found.</p>`;
                return;
            }

            movies.slice(0, 15).forEach((movie, index) => {
                if (!movie.poster_path) return;
                
                const card = document.createElement('div');
                card.classList.add('trending-card');
                card.style.position = 'relative';

                card.innerHTML = `
                    <span class="rank-number">${isSearch ? '' : index + 1}</span>
                    <img src="${IMAGE_BASE_URL}${movie.poster_path}" alt="${movie.title || movie.name}">
                `;

                card.addEventListener('click', () => {
                    playMovieTrailer(movie.id);
                });

                sliderContainer.appendChild(card);
            });

        } catch (error) {
            sliderContainer.innerHTML = `<p style="color: #e50914; padding: 20px;">Failed to load movies.</p>`;
        }
    }

    async function playMovieTrailer(movieId) {
        try {
            const response = await fetch(`${BASE_URL}/movie/${movieId}/videos`, options);
            const data = await response.json();
            const videos = data.results;

            const trailer = videos.find(video => video.site === 'YouTube' && (video.type === 'Trailer' || video.type === 'Teaser'));

            if (trailer) {
                trailerPlayer.src = `https://www.youtube.com/embed/${trailer.key}?autoplay=1`;
                videoModal.style.display = 'flex';
            } else {
                alert("Sorry, trailer not available for this movie!");
            }
        } catch (error) {
            console.error("Error loading video:", error);
        }
    }

    closeModal.addEventListener('click', () => {
        videoModal.style.display = 'none';
        trailerPlayer.src = ''; 
    });

    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.trim();
        clearTimeout(searchTimeout);

        if (query.length > 0) {
            sectionTitle.textContent = `Results for: "${query}"`;
            searchTimeout = setTimeout(() => {
                fetchMovies(`${BASE_URL}/search/movie?query=${encodeURIComponent(query)}`, true);
            }, 500);
        } else {
            const currentLang = document.querySelector('.lang-switcher').value;
            sectionTitle.textContent = currentLang === 'hi' ? 'अभी ट्रेंडिंग में है' : 'Trending Now';
            fetchMovies(`${BASE_URL}/trending/movie/day`, false);
        }
    });

    const langSwitchers = document.querySelectorAll('.lang-switcher');
    const translatableElements = document.querySelectorAll('.data-translate');
    const emailInputs = document.querySelectorAll('.email-input');

    const placeholders = {
        en: "Email address",
        hi: "ईमेल एड्रेस"
    };

    function changeLanguage(lang) {
        translatableElements.forEach(el => {
            const translation = el.getAttribute(`data-${lang}`);
            if (translation) {
                const icon = el.querySelector('.icon') || el.querySelector('.arrow');
                if (icon) {
                    el.firstChild.textContent = translation; 
                } else {
                    el.textContent = translation;
                }
            }
        });

        emailInputs.forEach(input => {
            input.placeholder = placeholders[lang];
        });

        langSwitchers.forEach(switcher => {
            switcher.value = lang;
        });

        if (searchInput.value.trim() === '') {
            sectionTitle.textContent = lang === 'hi' ? 'अभी ट्रेंडिंग में है' : 'Trending Now';
        }
    }

    langSwitchers.forEach(switcher => {
        switcher.addEventListener('change', (e) => {
            changeLanguage(e.target.value);
        });
    });

    const leftArrow = document.querySelector('.left-arrow');
    const rightArrow = document.querySelector('.right-arrow');

    if (sliderContainer && leftArrow && rightArrow) {
        rightArrow.addEventListener('click', () => { sliderContainer.scrollLeft += 400; });
        leftArrow.addEventListener('click', () => { sliderContainer.scrollLeft -= 400; });
    }

    const accordionHeaders = document.querySelectorAll('.accordion-header');
    accordionHeaders.forEach(header => {
        header.addEventListener('click', function() {
            const body = this.nextElementSibling;
            const icon = this.querySelector('.icon');
            const isActive = body.style.maxHeight && body.style.maxHeight !== '0px';

            document.querySelectorAll('.accordion-body').forEach(item => item.style.maxHeight = '0px');
            document.querySelectorAll('.icon').forEach(ic => ic.textContent = '+');

            if (!isActive) {
                body.style.maxHeight = body.scrollHeight + "px";
                icon.textContent = '×';
            }
        });
    });
});