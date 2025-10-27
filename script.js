// Wait for DOM to be fully loaded
document.addEventListener("DOMContentLoaded", function () {
  // Simple filtering + search + lightbox player
  const filters = document.querySelectorAll("#filters .btn");
  const cards = Array.from(document.querySelectorAll("#grid .card"));
  const search = document.getElementById("search");

  filters.forEach((b) =>
    b.addEventListener("click", () => {
      filters.forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      const f = b.dataset.filter;
      applyFilter(f, search.value.trim().toLowerCase());
    })
  );

  search.addEventListener("input", () => {
    const active = document.querySelector("#filters .btn.active").dataset
      .filter;
    applyFilter(active, search.value.trim().toLowerCase());
  });

  // FIXED FILTER FUNCTION
  function applyFilter(filter, query) {
    let visibleCards = 0;

    cards.forEach((c) => {
      const cat = c.dataset.category;
      const title = c.dataset.title.toLowerCase();
      const matchesCat = filter === "all" || cat === filter;
      const matchesQuery =
        !query || title.includes(query) || cat.includes(query);

      if (matchesCat && matchesQuery) {
        c.classList.remove("hide");
        visibleCards++;
      } else {
        c.classList.add("hide");
      }
    });

    // Optional: Add a message if no results found
    const grid = document.getElementById("grid");
    let noResults = grid.querySelector(".no-results");

    if (visibleCards === 0) {
      if (!noResults) {
        noResults = document.createElement("div");
        noResults.className = "no-results";
        noResults.innerHTML = "<p>No videos found matching your criteria.</p>";
        noResults.style.gridColumn = "1 / -1";
        noResults.style.textAlign = "center";
        noResults.style.padding = "40px";
        noResults.style.color = "var(--muted)";
        grid.appendChild(noResults);
      }
    } else if (noResults) {
      noResults.remove();
    }
  }

  // Hover play preview with better error handling
  document.querySelectorAll(".thumb video").forEach((v) => {
    const thumb = v.closest(".thumb");

    // Add loading state
    v.addEventListener("loadstart", () => {
      thumb.classList.add("loading");
    });

    v.addEventListener("loadeddata", () => {
      thumb.classList.remove("loading");
    });

    v.addEventListener("error", () => {
      thumb.classList.remove("loading");
      console.log("Video failed to load:", v.src);
    });

    // Hover functionality
    v.closest(".card").addEventListener("mouseenter", () => {
      v.play().catch((e) => {
        console.log("Could not play video on hover:", e);
      });
    });

    v.closest(".card").addEventListener("mouseleave", () => {
      v.pause();
      v.currentTime = 0;
    });
  });

  // Lightbox functionality
  const modal = document.getElementById("modal");
  const modalVideo = document.getElementById("modalVideo");
  const modalTitle = document.getElementById("modalTitle");
  const modalSub = document.getElementById("modalSub");
  const close = document.getElementById("close");
  const downloadBtn = document.getElementById("downloadBtn");

  document.querySelectorAll(".play").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const card = btn.closest(".card");
      const thumbVideo = card.querySelector(".thumb video source");
      const src = thumbVideo.src;
      const title = card.dataset.title;

      modalTitle.textContent = title;
      modalSub.textContent = card.querySelector(".sub").textContent;
      openModal(src);
    });
  });

  function openModal(src) {
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    modalVideo.pause();

    // Change source and load
    modalVideo.querySelector("source").src = src;
    modalVideo.load();

    modalVideo.play().catch((e) => {
      console.log("Could not play modal video:", e);
    });

    downloadBtn.onclick = () => {
      window.open(src, "_blank");
    };
  }

  close.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    modalVideo.pause();
    modalVideo.currentTime = 0;
  }

  // Accessibility: keyboard close
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });

  // Pause other playing videos when opening modal
  modalVideo.addEventListener("play", () => {
    document.querySelectorAll(".thumb video").forEach((v) => {
      try {
        v.pause();
        v.currentTime = 0;
      } catch (e) {}
    });
  });

  // Initialize
  applyFilter("all", "");

  // Force load all videos
  document.querySelectorAll(".thumb video").forEach((v) => {
    v.load();
  });
});
