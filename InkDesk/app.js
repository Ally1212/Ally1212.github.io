(() => {
  "use strict";

  const captureForm = document.getElementById("capture");
  const ideaInput = document.getElementById("island-idea");
  const archiveList = document.getElementById("archive-list");
  const captureStatus = document.getElementById("capture-status");

  ideaInput.addEventListener("input", () => {
    ideaInput.removeAttribute("aria-invalid");
    captureStatus.textContent = "";
  });

  captureForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const idea = ideaInput.value.trim();
    if (!idea) {
      ideaInput.setAttribute("aria-invalid", "true");
      captureStatus.textContent = "请先写一句示例灵感。";
      ideaInput.focus({ preventScroll: true });
      return;
    }

    const item = document.createElement("li");
    const timeLabel = document.createElement("span");
    timeLabel.className = "archive-time";
    timeLabel.textContent = "刚刚";
    const ideaText = document.createElement("span");
    ideaText.className = "archive-text";
    ideaText.textContent = idea;
    item.append(timeLabel, ideaText);
    archiveList.prepend(item);
    archiveList.scrollTop = 0;

    ideaInput.value = "";
    ideaInput.removeAttribute("aria-invalid");
    captureStatus.textContent = "已归档到示例日期，共 " + archiveList.children.length + " 条。";
    ideaInput.focus({ preventScroll: true });
  });

  const openNote = document.getElementById("open-markdown");
  const returnToDraft = document.getElementById("return-to-draft");
  const draft = document.getElementById("writing-draft");
  const reading = document.getElementById("external-reading");
  const readingState = document.getElementById("reading-state");

  function showReading(isReading) {
    draft.hidden = isReading;
    reading.hidden = !isReading;
    openNote.hidden = isReading;
    returnToDraft.hidden = !isReading;
    readingState.textContent = isReading ? "外部 Markdown · 只读" : "库内笔记 · 可编辑";

    const nextButton = isReading ? returnToDraft : openNote;
    nextButton.focus({ preventScroll: true });
  }

  openNote.addEventListener("click", () => showReading(true));
  returnToDraft.addEventListener("click", () => showReading(false));

  const snapshotButton = document.getElementById("capture-snapshot");
  const draftText = document.getElementById("draft-text");
  const snapshotBody = document.getElementById("snapshot-body");
  const snapshotStatus = document.getElementById("snapshot-status");
  let snapshotCount = 0;

  snapshotButton.addEventListener("click", () => {
    snapshotBody.textContent = draftText.value || "（示例正文为空）";
    snapshotCount += 1;
    snapshotStatus.textContent = "已生成第 " + snapshotCount + " 份演示快照。";
  });

  document.getElementById("archive-idea").disabled = false;
  draftText.readOnly = false;
  openNote.disabled = false;
  returnToDraft.disabled = false;
  snapshotButton.disabled = false;
})();
