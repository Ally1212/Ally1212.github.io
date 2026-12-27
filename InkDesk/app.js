(() => {
  const get = id => document.getElementById(id);
  const notes = [
    {title:"城市声音地图", body:"清晨六点，沿着河岸慢慢走。第一班渡船还没来，只有风吹过芦苇的声音。", heading:"下一次出发", tasks:[["带上录音笔", true],["记录渡船靠岸的声音", false]], quote:"闭上眼睛，再听一遍。"},
    {title:"周末书单",body:"把周末的下午留给一本书。读到喜欢的段落，就在旁边写下自己的想法。",heading:"在读",tasks:[["《瓦尔登湖》",false],["《草木缘情》",true]],quote:"读慢一点，记得就久一点。"},
    {title:"十二月手记",body:"天气一冷，房间里的声音变得清晰起来。水壶在沸腾，窗台上有雨滴落下。",heading:"这个月的小事",tasks:[["洗出今年的最后一卷胶片",false],["给老朋友寄一张明信片",false]],quote:"留一点时间，给没有计划的事。"}
  ];
  const journal = {title:"12 月 26 日", log:[["09:12:26","想做一份城市声音地图。"]]};
  let active = notes[0];
  let lastNote = active;
  let composing = false;
  const mac = get("demo");
  const small = matchMedia("(max-width: 540px)");
  const create = (tag, text) => {
    const element = document.createElement(tag);
    element.textContent = text;
    return element;
  };
  function markdown(note) {
    if (note.log) return note.log.map(([time, text]) => "### " + time + "\n\n> " + text).join("\n\n");
    const checks = note.tasks.map(([title, checked]) => "- [" + (checked ? "x" : " ") + "] " + title).join("\n");
    return [note.body, note.heading && "## " + note.heading, checks, note.quote && "> " + note.quote].filter(Boolean).join("\n\n");
  }
  function sync() {
    const source = markdown(active);
    get("raw").textContent = source || "（正文为空）";
    get("count").textContent = Array.from(source).length + " 字符";
  }
  function rail(open) {
    mac.classList.toggle("compact", !open && !small.matches);
    mac.classList.toggle("mobile-open", open && small.matches);
    mac.querySelector(".editor").inert = open && small.matches;
  }
  function closeRail() {
    rail(false);
    get("unfold").focus({preventScroll:true});
  }
  function list() {
    const isLog = active === journal;
    const needle = get("filter").value.trim().toLowerCase();
    get("docs").setAttribute("aria-pressed", String(!isLog));
    get("ideas").setAttribute("aria-pressed", String(isLog));
    get("group").hidden = isLog || Boolean(needle);
    get("entries").hidden = !get("group").hidden && get("group").getAttribute("aria-expanded")==="false";
    const items = (isLog ? [journal] : notes).filter(note => !needle || (note.title+" "+markdown(note)).toLowerCase().includes(needle));
    get("nohit").hidden = items.length>0;
    const buttons = items.map(note => {
      const button = document.createElement("button");
      button.type="button";
      button.className="doc";
      button.setAttribute("aria-current",String(note===active));
      button.append(get("doc-icon").content.cloneNode(true),create("span", note.title || "未命名文档"));
      button.addEventListener("click",()=> {
        show(note);
        if(small.matches) rail(false);
        get("pages").focus({preventScroll:true});
      });
      return button;
    });
    get("entries").replaceChildren(...buttons);
  }
  function editable(tag, field, placeholder) {
    const element = create(tag, active[field]);
    element.setAttribute("contenteditable","plaintext-only");
    if (element.contentEditable !== "plaintext-only") {
      element.removeAttribute("contenteditable");
      return element;
    }
    element.setAttribute("role","textbox");
    element.setAttribute("aria-label",placeholder);
    element.setAttribute("data-placeholder",placeholder);
    element.setAttribute("spellcheck","false");
    if (field === "title") {
      element.addEventListener("keydown",event=>{
        if(event.key==="Enter" && !event.isComposing && event.keyCode!==229) {
          event.preventDefault();
          element.nextElementSibling.focus();
        }
      });
    } else {
      element.setAttribute("aria-multiline","true");
    }
    element.addEventListener("input",()=>{
      active[field] = element.innerText || element.textContent;
      if (field === "title" || get("filter").value) list();
      sync();
    });
    return element;
  }
  function show(note) {
    active = note;
    if (note!==journal) lastNote=note;
    const paper=get("pages");
    get("sectionname").textContent=note===journal ? "灵感" : "文档";
    if (note===journal) {
      paper.replaceChildren(create("h2","灵感 · 12 月 26 日"));
      for (const [time, thought] of note.log) {
        const item = document.createElement("div");
        item.className="log";
        const stamp = create("time",time);
        stamp.className="log-time";
        item.append(stamp,create("blockquote",thought));
        paper.append(item);
      }
    } else {
      paper.replaceChildren(editable("h2","title","输入标题"),editable("p","body","开始写作…"));
      if (note.heading) paper.append(create("h3",note.heading));
      for(const task of note.tasks) {
        const label=document.createElement("label");
        label.className="task";
        const check=document.createElement("input");
        check.type="checkbox";
        check.checked=task[1];
        check.addEventListener("change",()=> {task[1]=check.checked; sync();});
        label.append(check,create("span",task[0]));
        paper.append(label);
      }
      if (note.quote) paper.append(create("blockquote",note.quote));
    }
    list();
    sync();
  }
  mac.addEventListener("click", event => {
    if (event.target === mac && mac.classList.contains("mobile-open")) closeRail();
  });
  get("filter").addEventListener("input",list);
  get("group").addEventListener("click",()=>{
    const group=get("group");
    group.setAttribute("aria-expanded", String(group.getAttribute("aria-expanded")!=="true"));
    list();
  });
  get("docs").addEventListener("click",()=>{get("filter").value=""; show(lastNote);});
  get("ideas").addEventListener("click",()=>{get("filter").value="";show(journal);});
  get("fold").addEventListener("click", closeRail);
  get("unfold").addEventListener("click",()=>{rail(true);get("fold").focus({preventScroll:true});});
  get("rail").addEventListener("keydown", event => {
    if (event.key !== "Escape" || event.isComposing || event.keyCode === 229 || !mac.classList.contains("mobile-open")) return;
    if (event.target === get("filter") && get("filter").value) return;
    event.preventDefault();
    closeRail();
  });
  small.addEventListener("change", () => {
    const focused = document.activeElement;
    rail(!small.matches);
    if (small.matches && get("rail").contains(focused)) get("unfold").focus({preventScroll:true});
    if (!small.matches && focused === get("unfold")) get("fold").focus({preventScroll:true});
  });
  get("new").addEventListener("click",()=>{
    const note={title:"",body:"",tasks:[]};
    notes.unshift(note);
    get("filter").value="";
    get("group").setAttribute("aria-expanded","true");
    show(note);
    get("pages").firstElementChild.focus();
  });
  get("appearance").addEventListener("click",()=>{
    const night=mac.classList.toggle("night");
    get("appearance").title=night?"预览浅色外观":"预览深色外观";
    get("appearance").setAttribute("aria-label",get("appearance").title);
  });
  get("source").addEventListener("click",()=>{
    get("rawbox").hidden=!get("rawbox").hidden;
    get("source").setAttribute("aria-expanded",String(!get("rawbox").hidden));
    get("source").firstChild.nodeValue=get("rawbox").hidden?"查看 .md 原文 ":"收起 .md 原文 ";
  });
  const thought=get("thought");
  thought.addEventListener("compositionstart",()=>{composing=true;});
  thought.addEventListener("compositionend",()=>{composing=false;});
  thought.addEventListener("keydown",event=>{
    if (event.key==="Enter" && (event.repeat || event.keyCode===229 || composing || event.isComposing)) event.preventDefault();
  });
  get("capture").addEventListener("submit",event=>{
    event.preventDefault();
    if (composing) return;
    const text=thought.value.trim();
    if (!text) {
      get("status").textContent="先写一句灵感吧。";
      get("saved").hidden=true;
      thought.focus();
      return;
    }
    const time=new Date(Date.UTC(2026,11,26,14,30,journal.log.length+7)).toISOString().slice(11,19);
    journal.log.push([time,text]);
    get("status").textContent=time+" · 已归档至 2026-12-26.md";
    get("saved").textContent=text;
    get("saved").hidden=false;
    get("back").hidden=false;
    thought.value="";
    if (active===journal) show(journal);
  });
  get("back").addEventListener("click",()=>{
    get("filter").value="";
    show(journal);
    if (small.matches) rail(false);
    requestAnimationFrame(() => get("pages").focus({preventScroll:true}));
  });
  function openLinkedDisclosure() {
    if (location.hash === "#reading" || location.hash === "#share") {
      get(location.hash.slice(1)).open = true;
    }
  }
  window.addEventListener("hashchange", openLinkedDisclosure);
  openLinkedDisclosure();
  show(active);
  for (const control of document.querySelectorAll("[data-demo-control]")) control.disabled = false;
  get("new").disabled = !get("pages").firstElementChild.hasAttribute("contenteditable");
})();

(() => {
  const header = document.querySelector('.frame > header');
  const hero = document.querySelector('.hero');
  const writing = document.getElementById('writing');
  const pages = writing?.querySelector('#pages');
  if (!header || !hero || !pages || !window.matchMedia || !window.IntersectionObserver) return;

  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  if (!motion.addEventListener) return;
  const sections = [header, hero, writing];
  const startClass = 'na-writing-start';
  const pageClass = 'na-writing-page';
  const observer = new window.IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || !motion.matches) continue;
      observer.unobserve(entry.target);
      if (document.activeElement && entry.target.contains(document.activeElement)) continue;
      entry.target.classList.add(startClass);
      if (entry.target === writing) {
        const completed = Array.from(pages.querySelectorAll('.task input')).find(input => input.checked);
        completed?.classList.add('na-writing-mark');
      }
    }
  });

  function stop(section) {
    observer.unobserve(section);
    section.classList.remove(startClass);
    if (section === writing) {
      pages.classList.remove(pageClass);
      pages.querySelector('.na-writing-mark')?.classList.remove('na-writing-mark');
    }
  }

  function start() {
    for (const section of sections) {
      stop(section);
      if (motion.matches) observer.observe(section);
    }
  }

  for (const section of sections) {
    const interrupt = () => stop(section);
    section.addEventListener('pointerdown', interrupt, {passive:true});
    section.addEventListener('focusin', interrupt);
    section.addEventListener('input', interrupt);
  }

  if (window.MutationObserver) {
    let title = pages.firstElementChild;
    const documents = new window.MutationObserver(() => {
      if (title === pages.firstElementChild) return;
      title = pages.firstElementChild;
      stop(writing);
      if (!motion.matches || document.activeElement?.isContentEditable) return;
      pages.classList.add(pageClass);
    });
    documents.observe(pages, {childList:true});
  }

  motion.addEventListener('change', start);
  start();
})();

(() => {
  "use strict";

  const island = document.getElementById("island");
  const capture = island?.querySelector("#capture");
  const saved = island?.querySelector(".receipt #saved");
  if (!capture || !saved || typeof matchMedia !== "function") return;

  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const openingClass = "na-island-opening";
  let receiptAnimation;

  function settleOpening() {
    capture.classList.remove(openingClass);
  }

  if (typeof IntersectionObserver === "function") {
    const threshold = .15;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= threshold)) return;
      observer.disconnect();
      if (motion.matches && !capture.contains(document.activeElement)) capture.classList.add(openingClass);
    }, { threshold });

    observer.observe(capture);


    capture.addEventListener("animationend", (event) => {
      if (event.target === capture && event.animationName === "na-island-expand") settleOpening();
    });
    capture.addEventListener("pointerdown", settleOpening, { passive: true });
    capture.addEventListener("focusin", settleOpening);
  }

  if (typeof MutationObserver === "function" && typeof saved.animate === "function") {
    const receipt = new MutationObserver(() => {
      receiptAnimation?.cancel();
      if (!motion.matches || saved.hidden) return;

      receiptAnimation = saved.animate([
        { opacity: .72, transform: "translateY(3px)" },
        { opacity: 1, transform: "none" },
      ], { duration: 200, easing: "cubic-bezier(.22,1,.36,1)" });
    });
    receipt.observe(saved, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  }

  motion.addEventListener?.("change", () => {
    settleOpening();
    receiptAnimation?.cancel();
  });
})();

(() => {
  "use strict";

  if (typeof IntersectionObserver !== "function" || typeof matchMedia !== "function") return;

  const preference = matchMedia("(prefers-reduced-motion: no-preference)");
  const artworks = document.querySelectorAll("#files > .art, #icloud > .art");
  if (!artworks.length) return;

  const path = document.querySelector("#icloud > .art > svg > path[stroke-dasharray]");
  if (path) {
    const pulse = document.createElementNS(path.namespaceURI, "circle");
    pulse.classList.add("na-files-transit");
    pulse.setAttribute("r", "3.3");
    pulse.setAttribute("opacity", "0");
    pulse.setAttribute("pointer-events", "none");
    pulse.setAttribute("aria-hidden", "true");
    path.after(pulse);
  }

  const playingClass = "na-files-playing";
  const visibleFraction = .45;
  const pending = new Set(artworks);
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.intersectionRatio < visibleFraction || !pending.delete(entry.target)) continue;
      observer.unobserve(entry.target);
      if (!preference.matches) continue;
      const artwork = entry.target;
      artwork.classList.add(playingClass);
      setTimeout(() => artwork.classList.remove(playingClass), 940);
    }
  }, { threshold: visibleFraction });

  function updateMotion() {
    observer.disconnect();
    if (preference.matches) {
      for (const artwork of pending) observer.observe(artwork);
    } else {
      for (const artwork of artworks) artwork.classList.remove(playingClass);
    }
  }

  preference.addEventListener?.("change", updateMotion);
  updateMotion();
})();
