(function () {
  const tools = window.TOOLS_DATA || [];
  const LICENSE_CODE = "DIR2026";

  const gridEl = document.getElementById("toolsGrid");
  const searchInput = document.getElementById("searchInput");
  const catButtons = document.querySelectorAll(".cat-pill");
  const resultsCountEl = document.getElementById("resultsCount");

  // Detail modal elements
  const detailBackdrop = document.getElementById("detailModalBackdrop");
  const detailClose = document.getElementById("detailModalClose");
  const detailTitle = document.getElementById("detailTitle");
  const detailCat = document.getElementById("detailCat");
  const detailPrice = document.getElementById("detailPrice");
  const detailDesc = document.getElementById("detailDesc");
  const detailUseCases = document.getElementById("detailUseCases");
  const detailUrl = document.getElementById("detailUrl");

  // License / CSV modal elements
  const openCsvBtn = document.getElementById("openCsvModalBtn");
  const csvBackdrop = document.getElementById("csvModalBackdrop");
  const csvClose = document.getElementById("csvModalClose");
  const licenseInput = document.getElementById("licenseCodeInput");
  const unlockCsvBtn = document.getElementById("unlockCsvBtn");
  const licenseError = document.getElementById("licenseError");

  let activeCategory = "Todas";
  let searchQuery = "";

  function normalizeText(str) {
    return (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function filterTools() {
    const q = normalizeText(searchQuery.trim());
    return tools.filter((tool) => {
      const matchesCat = activeCategory === "Todas" || tool.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      const haystack = normalizeText(
        [tool.name, tool.category, tool.pricing, tool.description, ...(tool.useCases || [])].join(" ")
      );
      return haystack.includes(q);
    });
  }

  function renderTools() {
    const filtered = filterTools();
    resultsCountEl.textContent = `Mostrando ${filtered.length} de ${tools.length} herramientas`;

    if (filtered.length === 0) {
      gridEl.innerHTML = `
        <div class="empty-state">
          <p>No se encontraron herramientas para tu búsqueda. Prueba con otro término o categoría.</p>
        </div>
      `;
      return;
    }

    gridEl.innerHTML = filtered
      .map(
        (tool) => `
        <article class="tool-card" data-id="${tool.id}" tabindex="0" role="button" aria-label="Ver ficha detallada de ${tool.name}">
          <div>
            <div class="tool-top">
              <h2 class="tool-name">${tool.name}</h2>
              <span class="tool-cat">${tool.category}</span>
            </div>
            <p class="tool-desc">${tool.description}</p>
          </div>
          <div class="tool-footer">
            <span class="tool-price">${tool.pricing}</span>
            <span class="tool-more">Ver ficha →</span>
          </div>
        </article>
      `
      )
      .join("");
  }

  function openDetailModal(toolId) {
    const tool = tools.find((t) => t.id === Number(toolId));
    if (!tool) return;

    detailTitle.textContent = tool.name;
    detailCat.textContent = tool.category;
    detailPrice.textContent = tool.pricing;
    detailDesc.textContent = tool.description;
    detailUseCases.innerHTML = (tool.useCases || [])
      .map((uc) => `<li>${uc}</li>`)
      .join("");
    detailUrl.href = tool.url;

    detailBackdrop.classList.add("open");
    detailBackdrop.setAttribute("aria-hidden", "false");
  }

  function closeDetailModal() {
    detailBackdrop.classList.remove("open");
    detailBackdrop.setAttribute("aria-hidden", "true");
  }

  function openCsvModal() {
    licenseError.style.display = "none";
    licenseInput.value = "";
    csvBackdrop.classList.add("open");
    csvBackdrop.setAttribute("aria-hidden", "false");
    setTimeout(() => licenseInput.focus(), 50);
  }

  function closeCsvModal() {
    csvBackdrop.classList.remove("open");
    csvBackdrop.setAttribute("aria-hidden", "true");
  }

  function escapeCsvCell(value) {
    const str = String(value || "").replace(/"/g, '""');
    return `"${str}"`;
  }

  function downloadCsv() {
    const headers = ["ID", "Nombre", "Categoría", "Precio / Freemium", "Descripción", "Casos de uso", "URL"];
    const rows = tools.map((t) => [
      t.id,
      t.name,
      t.category,
      t.pricing,
      t.description,
      (t.useCases || []).join(" | "),
      t.url
    ]);

    const csvContent =
      "\uFEFF" +
      [headers, ...rows]
        .map((row) => row.map(escapeCsvCell).join(","))
        .join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "directorio-ia-espana-2026-60-herramientas.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Event listeners
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderTools();
  });

  catButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      catButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.category;
      renderTools();
    });
  });

  gridEl.addEventListener("click", (e) => {
    const card = e.target.closest(".tool-card");
    if (card) openDetailModal(card.dataset.id);
  });

  gridEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const card = e.target.closest(".tool-card");
      if (card) {
        e.preventDefault();
        openDetailModal(card.dataset.id);
      }
    }
  });

  detailClose.addEventListener("click", closeDetailModal);
  detailBackdrop.addEventListener("click", (e) => {
    if (e.target === detailBackdrop) closeDetailModal();
  });

  openCsvBtn.addEventListener("click", openCsvModal);
  csvClose.addEventListener("click", closeCsvModal);
  csvBackdrop.addEventListener("click", (e) => {
    if (e.target === csvBackdrop) closeCsvModal();
  });

  unlockCsvBtn.addEventListener("click", () => {
    const entered = licenseInput.value.trim().toUpperCase();
    if (entered === LICENSE_CODE) {
      licenseError.style.display = "none";
      downloadCsv();
      closeCsvModal();
    } else {
      licenseError.style.display = "block";
    }
  });

  licenseInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") unlockCsvBtn.click();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeDetailModal();
      closeCsvModal();
    }
  });

  renderTools();
})();
