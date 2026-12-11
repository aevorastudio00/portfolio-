(function () {
  const failedImage = 'assets/images/favicon.png';

  document.querySelectorAll('img').forEach(image => {
    if (!image.hasAttribute('loading') && !image.hasAttribute('fetchpriority')) {
      image.loading = 'lazy';
    }

    const showFallback = () => {
      if (image.dataset.fallbackApplied === 'true') return;
      image.dataset.fallbackApplied = 'true';
      image.classList.add('image-load-fallback');
      if (!image.src.endsWith('/assets/images/favicon.png')) {
        image.src = failedImage;
      }
    };

    image.addEventListener('error', showFallback);
    if (image.complete && image.naturalWidth === 0) showFallback();
  });

})();
