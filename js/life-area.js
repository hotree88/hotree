// 生活圈照片區域篩選與自動播放瀏覽器。
(function () {
  "use strict";

  const gallery = document.querySelector(".life-area-gallery");
  const filterButtons = Array.from(
    document.querySelectorAll("[data-area-filter]"),
  );
  const resultCount = document.querySelector(".life-area-result-count");
  const dialog = document.querySelector(".life-area-modal");
  const modalImage = document.querySelector(".life-area-modal-image");
  const modalCaption = document.querySelector(".life-area-modal-caption");
  const pauseButton = document.querySelector(".life-area-modal-toggle");
  const photoButtons = Array.from(gallery.querySelectorAll(".life-area-photo"));
  const autoplayDelay = 3500;
  let visiblePhotos = [];
  let currentIndex = 0;
  let autoplayTimer = null;
  let isPaused = false;

  function renderArea(area) {
    let visibleCount = 0;

    photoButtons.forEach(function (photoButton) {
      const isVisible = photoButton.dataset.area === area;
      photoButton.closest("figure").hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    filterButtons.forEach(function (button) {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.areaFilter === area),
      );
    });

    resultCount.textContent = "共 " + visibleCount + " 張照片";
    visiblePhotos = photoButtons.filter(function (photoButton) {
      return photoButton.dataset.area === area;
    });
  }

  function showSlide(index) {
    currentIndex = (index + visiblePhotos.length) % visiblePhotos.length;
    const photoButton = visiblePhotos[currentIndex];
    const thumbnail = photoButton.querySelector("img");
    const caption = photoButton.closest("figure").querySelector("figcaption");

    modalImage.src = thumbnail.currentSrc || thumbnail.src;
    modalImage.alt = thumbnail.alt;
    modalCaption.textContent = caption.textContent;
  }

  function stopAutoplay() {
    window.clearInterval(autoplayTimer);
    autoplayTimer = null;
  }

  function startAutoplay() {
    stopAutoplay();
    if (isPaused || visiblePhotos.length < 2) return;

    autoplayTimer = window.setInterval(function () {
      showSlide(currentIndex + 1);
    }, autoplayDelay);
  }

  function setPaused(paused) {
    isPaused = paused;
    pauseButton.textContent = isPaused ? "繼續播放" : "暫停播放";
    pauseButton.setAttribute("aria-pressed", String(isPaused));
    startAutoplay();
  }

  function openModal(photoButton) {
    visiblePhotos = photoButtons.filter(function (button) {
      return !button.closest("figure").hidden;
    });
    currentIndex = visiblePhotos.indexOf(photoButton);
    setPaused(false);
    showSlide(currentIndex);
    dialog.showModal();
  }

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      renderArea(button.dataset.areaFilter);
    });
  });

  photoButtons.forEach(function (photoButton) {
    photoButton.addEventListener("click", function () {
      openModal(photoButton);
    });
  });

  modalImage.addEventListener("click", function () {
    setPaused(!isPaused);
  });

  pauseButton.addEventListener("click", function () {
    setPaused(!isPaused);
  });

  document
    .querySelector(".life-area-modal-close")
    .addEventListener("click", function () {
      dialog.close();
    });

  document
    .querySelector(".life-area-modal-previous")
    .addEventListener("click", function () {
      showSlide(currentIndex - 1);
    });

  document
    .querySelector(".life-area-modal-next")
    .addEventListener("click", function () {
      showSlide(currentIndex + 1);
    });

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("close", stopAutoplay);

  dialog.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") {
      showSlide(currentIndex - 1);
    } else if (event.key === "ArrowRight") {
      showSlide(currentIndex + 1);
    }
  });

  renderArea(filterButtons[0].dataset.areaFilter);
})();
