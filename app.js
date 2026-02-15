(function () {
  const state = {
    format: "pdf",
    mode: "page",
    pdfDoc: null,
    numPages: 0,
    fileName: "",
    outlineEntries: [],
  };

  const ui = {
    formatPdfBtn: document.getElementById("formatPdfBtn"),
    formatEpubBtn: document.getElementById("formatEpubBtn"),
    fileInput: document.getElementById("fileInput"),
    dropzone: document.getElementById("dropzone"),
    fileStatus: document.getElementById("fileStatus"),
    docStatus: document.getElementById("docStatus"),
    fileError: document.getElementById("fileError"),
    modePageBtn: document.getElementById("modePageBtn"),
    modeTocBtn: document.getElementById("modeTocBtn"),
    tocUnavailableMsg: document.getElementById("tocUnavailableMsg"),
    pageRangePanel: document.getElementById("pageRangePanel"),
    tocPanel: document.getElementById("tocPanel"),
    startPageInput: document.getElementById("startPageInput"),
    endPageInput: document.getElementById("endPageInput"),
    rangeHint: document.getElementById("rangeHint"),
    rangeError: document.getElementById("rangeError"),
    tocSelect: document.getElementById("tocSelect"),
    tocRangeHint: document.getElementById("tocRangeHint"),
    extractBtn: document.getElementById("extractBtn"),
    copyBtn: document.getElementById("copyBtn"),
    extractStatus: document.getElementById("extractStatus"),
    copyStatus: document.getElementById("copyStatus"),
    resultArea: document.getElementById("resultArea"),
    resultText: document.getElementById("resultText"),
    resultMeta: document.getElementById("resultMeta"),
  };

  if (!window.pdfjsLib) {
    ui.docStatus.textContent = "pdf.js를 불러오지 못했습니다. 네트워크를 확인해주세요.";
    return;
  }

  window.pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";

  bindEvents();
  updateModeUI();
  updateExtractAvailability();
  updateCopyAvailability();

  function bindEvents() {
    ui.formatPdfBtn.addEventListener("click", function () {
      state.format = "pdf";
      ui.formatPdfBtn.classList.add("btn--selected");
      ui.formatEpubBtn.classList.remove("btn--selected");
    });

    ui.fileInput.addEventListener("change", async function (event) {
      const file = event.target.files && event.target.files[0];
      if (!file) {
        return;
      }
      await handlePdfFile(file);
      ui.fileInput.value = "";
    });

    ui.dropzone.addEventListener("click", function () {
      ui.fileInput.click();
    });

    ui.dropzone.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        ui.fileInput.click();
      }
    });

    ["dragenter", "dragover"].forEach(function (eventName) {
      ui.dropzone.addEventListener(eventName, function (event) {
        event.preventDefault();
        event.stopPropagation();
        ui.dropzone.classList.add("is-dragover");
      });
    });

    ["dragleave", "drop"].forEach(function (eventName) {
      ui.dropzone.addEventListener(eventName, function (event) {
        event.preventDefault();
        event.stopPropagation();
        ui.dropzone.classList.remove("is-dragover");
      });
    });

    ui.dropzone.addEventListener("drop", async function (event) {
      const files = event.dataTransfer && event.dataTransfer.files;
      if (!files || files.length === 0) {
        return;
      }
      await handlePdfFile(files[0]);
    });

    ui.modePageBtn.addEventListener("click", function () {
      if (state.mode === "page") {
        return;
      }
      state.mode = "page";
      updateModeUI();
      updateExtractAvailability();
    });

    ui.modeTocBtn.addEventListener("click", function () {
      if (ui.modeTocBtn.disabled || state.mode === "toc") {
        return;
      }
      state.mode = "toc";
      updateModeUI();
      updateExtractAvailability();
    });

    ui.startPageInput.addEventListener("input", function () {
      validateRange();
      updateExtractAvailability();
    });

    ui.endPageInput.addEventListener("input", function () {
      validateRange();
      updateExtractAvailability();
    });

    ui.tocSelect.addEventListener("change", function () {
      updateTocRangeHint();
      updateExtractAvailability();
    });

    ui.extractBtn.addEventListener("click", extractText);
    ui.copyBtn.addEventListener("click", copyExtractedText);
  }

  async function handlePdfFile(file) {
    hideFileError();
    ui.copyStatus.textContent = "";
    clearExtractedResult();
    updateCopyAvailability();

    if (!isPdfFile(file)) {
      resetPdfState();
      showFileError("PDF 파일만 업로드할 수 있습니다.");
      return;
    }

    state.fileName = file.name;
    ui.fileStatus.textContent = "파일 로딩 중: " + file.name;
    ui.docStatus.textContent = "PDF를 분석하는 중입니다...";
    ui.extractStatus.textContent = "PDF 분석 완료 후 추출 버튼이 활성화됩니다.";
    ui.extractBtn.disabled = true;
    ui.copyBtn.disabled = true;

    try {
      const data = await file.arrayBuffer();
      const loadingTask = window.pdfjsLib.getDocument({ data: data });
      state.pdfDoc = await loadingTask.promise;
      state.numPages = state.pdfDoc.numPages;

      ui.fileStatus.textContent = "선택된 파일: " + state.fileName;
      ui.docStatus.textContent = "총 페이지 수: " + state.numPages;

      resetRangeInputs();
      await buildOutlineEntries();
      validateRange();
      updateExtractAvailability();
    } catch (error) {
      resetPdfState();
      showFileError("PDF를 열 수 없습니다. 손상된 파일인지 확인해주세요.");
      ui.docStatus.textContent = "PDF 분석에 실패했습니다.";
      console.error(error);
    }
  }

  function isPdfFile(file) {
    if (!file) {
      return false;
    }
    const isMimePdf = file.type === "application/pdf";
    const hasPdfExtension = /\.pdf$/i.test(file.name || "");
    return isMimePdf || hasPdfExtension;
  }

  function resetPdfState() {
    state.pdfDoc = null;
    state.numPages = 0;
    state.fileName = "";
    state.outlineEntries = [];

    ui.fileStatus.textContent = "아직 파일을 선택하지 않았습니다.";
    ui.docStatus.textContent = "PDF를 업로드하면 페이지 수와 목차를 분석합니다.";

    ui.modeTocBtn.disabled = true;
    state.mode = "page";
    updateModeUI();

    ui.tocSelect.innerHTML = "";
    ui.tocUnavailableMsg.classList.add("hidden");
    ui.tocRangeHint.textContent = "목차를 선택하면 해당 항목 + 하위 항목 전체 페이지를 추출합니다.";

    ui.startPageInput.value = "1";
    ui.endPageInput.value = "1";
    ui.startPageInput.min = "1";
    ui.endPageInput.min = "1";
    ui.startPageInput.max = "";
    ui.endPageInput.max = "";

    ui.rangeHint.textContent = "가능한 페이지 범위: PDF를 먼저 업로드해주세요.";
    hideRangeError();

    ui.extractBtn.disabled = true;
    ui.copyBtn.disabled = true;
    ui.extractStatus.textContent = "추출 대상이 준비되면 버튼이 활성화됩니다.";
    ui.copyStatus.textContent = "";

    clearExtractedResult();
    updateCopyAvailability();
  }

  function resetRangeInputs() {
    const max = Math.max(1, state.numPages);
    ui.startPageInput.min = "1";
    ui.endPageInput.min = "1";
    ui.startPageInput.max = String(max);
    ui.endPageInput.max = String(max);
    ui.startPageInput.value = "1";
    ui.endPageInput.value = String(max);
    ui.rangeHint.textContent = "가능한 페이지 범위: 1 - " + max;
  }

  async function buildOutlineEntries() {
    state.outlineEntries = [];
    ui.tocSelect.innerHTML = "";

    let outline = null;
    try {
      outline = await state.pdfDoc.getOutline();
    } catch (error) {
      console.error(error);
    }

    if (!outline || outline.length === 0) {
      applyNoTocState();
      return;
    }

    const flattened = [];
    let sequence = 0;

    async function walk(items, level) {
      for (const item of items) {
        const page = await resolveOutlinePage(item.dest);
        flattened.push({
          id: "toc-" + sequence,
          title: (item.title || "제목 없음").trim() || "제목 없음",
          level: level,
          page: page,
          sequence: sequence,
        });
        sequence += 1;

        if (item.items && item.items.length > 0) {
          await walk(item.items, level + 1);
        }
      }
    }

    await walk(outline, 0);

    const selectableCount = flattened.filter(function (entry) {
      return Number.isInteger(entry.page);
    }).length;

    if (selectableCount === 0) {
      applyNoTocState();
      return;
    }

    state.outlineEntries = flattened;
    ui.modeTocBtn.disabled = false;
    ui.tocUnavailableMsg.classList.add("hidden");

    renderTocOptions();
    updateTocRangeHint();
  }

  async function resolveOutlinePage(dest) {
    if (!dest) {
      return null;
    }

    try {
      let resolvedDest = dest;

      if (typeof resolvedDest === "string") {
        resolvedDest = await state.pdfDoc.getDestination(resolvedDest);
      }

      if (!Array.isArray(resolvedDest) || resolvedDest.length === 0) {
        return null;
      }

      const ref = resolvedDest[0];
      if (!ref) {
        return null;
      }

      const pageIndex = await state.pdfDoc.getPageIndex(ref);
      return pageIndex + 1;
    } catch {
      return null;
    }
  }

  function applyNoTocState() {
    state.outlineEntries = [];
    ui.modeTocBtn.disabled = true;

    if (state.mode === "toc") {
      state.mode = "page";
      updateModeUI();
    }

    ui.tocUnavailableMsg.classList.remove("hidden");
    ui.tocSelect.innerHTML = "";
    ui.tocRangeHint.textContent = "목차를 찾지 못했습니다.";
  }

  function renderTocOptions() {
    ui.tocSelect.innerHTML = "";

    let firstSelectableId = null;

    state.outlineEntries.forEach(function (entry) {
      const option = document.createElement("option");
      option.value = entry.id;

      const indentUnit = "\u00A0\u00A0";
      const indent = entry.level > 0 ? indentUnit.repeat(entry.level) + "ㄴ " : "";
      const pageLabel = Number.isInteger(entry.page) ? String(entry.page) : "?";
      option.textContent = indent + entry.title + "  (p." + pageLabel + ")";

      if (!Number.isInteger(entry.page)) {
        option.disabled = true;
      } else if (!firstSelectableId) {
        firstSelectableId = entry.id;
      }

      ui.tocSelect.appendChild(option);
    });

    if (firstSelectableId) {
      ui.tocSelect.value = firstSelectableId;
    }
  }

  function updateModeUI() {
    if (state.mode === "page") {
      ui.modePageBtn.classList.add("btn--selected");
      ui.modeTocBtn.classList.remove("btn--selected");
      ui.pageRangePanel.classList.remove("hidden");
      ui.tocPanel.classList.add("hidden");
      return;
    }

    ui.modePageBtn.classList.remove("btn--selected");
    ui.modeTocBtn.classList.add("btn--selected");
    ui.pageRangePanel.classList.add("hidden");
    ui.tocPanel.classList.remove("hidden");
  }

  function validateRange() {
    if (!state.pdfDoc) {
      showRangeError("PDF를 먼저 업로드해주세요.");
      return false;
    }

    const start = Number.parseInt(ui.startPageInput.value, 10);
    const end = Number.parseInt(ui.endPageInput.value, 10);

    if (!Number.isInteger(start) || !Number.isInteger(end)) {
      showRangeError("시작 페이지와 끝 페이지를 숫자로 입력해주세요.");
      return false;
    }

    if (start < 1 || end < 1) {
      showRangeError("페이지 번호는 1 이상이어야 합니다.");
      return false;
    }

    if (start > state.numPages || end > state.numPages) {
      showRangeError("페이지 범위를 벗어났습니다. 가능한 범위: 1 - " + state.numPages);
      return false;
    }

    if (start > end) {
      showRangeError("시작 페이지는 끝 페이지보다 작거나 같아야 합니다.");
      return false;
    }

    hideRangeError();
    return true;
  }

  function getSelectedTocRange() {
    if (!state.outlineEntries.length) {
      return null;
    }

    const selectedId = ui.tocSelect.value;
    const selectedIndex = state.outlineEntries.findIndex(function (entry) {
      return entry.id === selectedId;
    });

    if (selectedIndex < 0) {
      return null;
    }

    const selected = state.outlineEntries[selectedIndex];
    if (!Number.isInteger(selected.page)) {
      return null;
    }

    let endPage = state.numPages;

    for (let i = selectedIndex + 1; i < state.outlineEntries.length; i += 1) {
      const candidate = state.outlineEntries[i];
      if (!Number.isInteger(candidate.page)) {
        continue;
      }
      if (candidate.level <= selected.level && candidate.page > selected.page) {
        endPage = candidate.page - 1;
        break;
      }
    }

    if (endPage < selected.page) {
      endPage = selected.page;
    }

    return {
      title: selected.title,
      start: selected.page,
      end: endPage,
    };
  }

  function updateTocRangeHint() {
    const range = getSelectedTocRange();
    if (!range) {
      ui.tocRangeHint.textContent = "목차 항목을 선택해주세요.";
      return;
    }

    ui.tocRangeHint.textContent =
      '선택된 범위: "' + range.title + '" / p.' + range.start + " - p." + range.end;
  }

  function updateExtractAvailability() {
    if (!state.pdfDoc) {
      ui.extractBtn.disabled = true;
      updateCopyAvailability();
      return;
    }

    if (state.mode === "page") {
      ui.extractBtn.disabled = !validateRange();
      updateCopyAvailability();
      return;
    }

    ui.extractBtn.disabled = !getSelectedTocRange();
    updateCopyAvailability();
  }

  async function extractText() {
    if (!state.pdfDoc) {
      return;
    }

    ui.extractBtn.disabled = true;
    ui.copyBtn.disabled = true;
    ui.copyStatus.textContent = "";

    let startPage = 1;
    let endPage = state.numPages;
    let modeLabel = "페이지 범위";

    if (state.mode === "page") {
      if (!validateRange()) {
        updateExtractAvailability();
        return;
      }
      startPage = Number.parseInt(ui.startPageInput.value, 10);
      endPage = Number.parseInt(ui.endPageInput.value, 10);
    } else {
      const tocRange = getSelectedTocRange();
      if (!tocRange) {
        ui.extractStatus.textContent = "유효한 목차 항목을 선택해주세요.";
        updateExtractAvailability();
        return;
      }
      startPage = tocRange.start;
      endPage = tocRange.end;
      modeLabel = "목차: " + tocRange.title;
    }

    try {
      const text = await extractTextFromPages(startPage, endPage);
      ui.resultText.value = text;
      ui.resultArea.classList.remove("hidden");
      updateCopyAvailability();

      const pageCount = endPage - startPage + 1;
      ui.resultMeta.textContent =
        "추출 방식: " +
        modeLabel +
        " | 페이지: " +
        startPage +
        "-" +
        endPage +
        " (" +
        pageCount +
        "p) | 글자 수: " +
        text.length;
      ui.extractStatus.textContent = "추출이 완료되었습니다.";
    } catch (error) {
      ui.extractStatus.textContent = "텍스트 추출에 실패했습니다.";
      console.error(error);
    } finally {
      updateExtractAvailability();
    }
  }

  async function extractTextFromPages(startPage, endPage) {
    const chunks = [];

    for (let pageNo = startPage; pageNo <= endPage; pageNo += 1) {
      ui.extractStatus.textContent = "텍스트 추출 중... (" + pageNo + "/" + endPage + ")";

      const page = await state.pdfDoc.getPage(pageNo);
      const content = await page.getTextContent();
      const pageText = normalizeTextItems(content.items);

      chunks.push("[Page " + pageNo + "]\n" + pageText);
    }

    return chunks.join("\n\n").trim();
  }

  function normalizeTextItems(items) {
    let output = "";
    let lastY = null;

    items.forEach(function (item) {
      if (!item || typeof item.str !== "string") {
        return;
      }

      const y = Array.isArray(item.transform) ? item.transform[5] : null;
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 3) {
        output += "\n";
      }

      output += item.str;

      if (item.hasEOL) {
        output += "\n";
      } else {
        output += " ";
      }

      lastY = y;
    });

    return output
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .replace(/[ \t]{2,}/g, " ")
      .trim();
  }

  async function copyExtractedText() {
    const text = ui.resultText.value;
    if (!text) {
      ui.copyStatus.textContent = "복사할 내용이 없습니다.";
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      ui.copyStatus.textContent = "";
    } catch {
      ui.resultText.focus();
      ui.resultText.select();
      const copied = document.execCommand("copy");
      ui.copyStatus.textContent = copied ? "" : "복사에 실패했습니다. 텍스트를 직접 복사해주세요.";
    }
  }

  function clearExtractedResult() {
    ui.resultText.value = "";
    ui.resultMeta.textContent = "";
    ui.resultArea.classList.add("hidden");
  }

  function updateCopyAvailability() {
    const hasExtractedText = ui.resultText.value.trim().length > 0;
    const hasVisibleResult = !ui.resultArea.classList.contains("hidden");
    ui.copyBtn.disabled = !(hasExtractedText && hasVisibleResult);
  }

  function showFileError(message) {
    ui.fileError.textContent = message;
    ui.fileError.classList.remove("hidden");
  }

  function hideFileError() {
    ui.fileError.textContent = "";
    ui.fileError.classList.add("hidden");
  }

  function showRangeError(message) {
    ui.rangeError.textContent = message;
    ui.rangeError.classList.remove("hidden");
  }

  function hideRangeError() {
    ui.rangeError.textContent = "";
    ui.rangeError.classList.add("hidden");
  }
})();
