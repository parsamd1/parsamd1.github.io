// Replays Sortie's rule-mode plan for its own demo folder
// (scripts/make_demo_folder.py, then `sortie organize demo --dry-run --show-all`).
(() => {
  const plan = [
    { name: "Documents", tint: "#FFFFFF", wide: true, files: ["cover letter.docx", "flight-confirmation.pdf", "homepage-wireframe-notes.md", "interview-prep.md", "Invoice_March.pdf", "italy-itinerary.txt", "lease-agreement.pdf", "meeting notes.txt", "old-scan.pdf", "renters-insurance.txt", "resume-2026.docx", "Rome hotel booking.pdf"] },
    { name: "Images", tint: "#BDE3F4", files: ["IMG_0007.jpg", "IMG_2041.jpg", "IMG_2042.HEIC", "IMG_2043.HEIC"] },
    { name: "Screenshots", tint: "#DACFF7", files: ["Screenshot 2026-11-02 at 09.14.33.png", "Screenshot 2026-11-05 at 17.40.01.png"] },
    { name: "Spreadsheets", tint: "#C3EDC4", files: ["budget 2026.xlsx", "redesign-timeline.csv"] },
    { name: "Audio", tint: "#FBCDBF", files: ["podcast-episode-12.mp3", "voice memo.m4a"] },
    { name: "Apps & Installers", tint: "#DCE3E1", files: ["VSCode.dmg", "Zoom.pkg"] },
    { name: "Left where they are", tint: "#A9C2BA", left: true, files: ["random-data.qqq", "project-backup.zip"] },
  ];

  const $ = (id) => document.getElementById(id);
  const stage = $("desk-stage"), pile = $("pile"), folders = $("folders");
  const button = $("desk-button"), status = $("desk-status");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const files = [];
  let sorted = false;

  for (const group of plan) {
    const box = document.createElement("section");
    box.className = "folder" + (group.wide ? " wide" : "") + (group.left ? " left" : "");
    const title = document.createElement("h3");
    title.textContent = group.name;
    const list = document.createElement("ul");
    list.setAttribute("aria-label", group.name);
    box.append(title, list);
    folders.append(box);
    for (const name of group.files) {
      const el = document.createElement("li");
      el.className = "file";
      el.textContent = name;
      el.style.setProperty("--tint", group.tint);
      files.push({ el, list });
    }
  }

  // A fixed shuffle, so the mess looks the same on every visit.
  // The step must share no factor with the file count (26).
  const mess = files.map((_, i) => files[(i * 11 + 5) % files.length]);
  mess.forEach((file, i) => {
    file.el.style.setProperty("--r", `${((i * 37) % 11) - 5}deg`);
    file.el.style.setProperty("--y", `${((i * 23) % 13) - 6}px`);
  });

  function place(toSorted) {
    sorted = toSorted;
    if (sorted) files.forEach((f) => f.list.append(f.el));
    else pile.append(...mess.map((f) => f.el));
    pile.hidden = sorted;
    folders.hidden = !sorted;
  }

  // Keep the panel one height in both states, so the page never jumps.
  function reserve() {
    const was = sorted;
    stage.style.minHeight = pile.style.minHeight = "";
    place(true);
    const tall = stage.offsetHeight;
    place(false);
    const height = Math.max(tall, stage.offsetHeight);
    stage.style.minHeight = pile.style.minHeight = `${height}px`;
    place(was);
  }

  function toggle() {
    const before = files.map((f) => f.el.getBoundingClientRect());
    place(!sorted);
    button.textContent = sorted ? "Undo" : "Sort these files";
    status.textContent = sorted
      ? "24 files moved into 6 folders. 2 stayed put because no folder fit."
      : "Everything is back where it was.";
    if (calm.matches) return;
    files.forEach((f, i) => {
      const now = f.el.getBoundingClientRect();
      const x = before[i].left + before[i].width / 2 - now.left - now.width / 2;
      const y = before[i].top + before[i].height / 2 - now.top - now.height / 2;
      const rest = getComputedStyle(f.el).transform;
      const end = rest === "none" ? "" : rest;
      f.el.animate(
        [{ transform: `translate(${x}px, ${y}px) ${end}` }, { transform: end || "none" }],
        { duration: 620, delay: i * 14, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
    });
  }

  place(false);
  button.hidden = false;
  button.addEventListener("click", toggle);
  reserve();
  document.fonts?.ready.then(reserve);
  let width = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth !== width) { width = innerWidth; reserve(); }
  });
})();
