(() => {
  "use strict";
  const find = selector => document.querySelector(selector);
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  const str = value => typeof value === "string" ? value.trim() : "";
  function renderEnglishName(name) {
    const label = el("em", "", name);
    label.lang = "en";
    return label;
  }
  function setDisplayTitle(node, title) {
    const parts = title.match(/^(.+?)([：:]\s*)([A-Za-z][^：:\n]*)$/u);
    if (!parts) {
      node.replaceChildren(el("span", "work-title-main", title));
      return;
    }
    const english = el("em", "work-title-en", parts[3]);
    english.lang = "en";
    node.replaceChildren(el("span", "work-title-main", parts[1]), el("span", "sr-only", parts[2]), english);
  }
  function externalUrl(value) {
    try {
      const url = new URL(str(value));
      return ["https:", "http:"].includes(url.protocol) ? url.href : "";
    } catch { return ""; }
  }
  function mediaPath(value) {
    const path = str(value);
    if (!path || /^[/\\#?]|[\\:]|[\u0000-\u001f]/.test(path)) return "";
    try {
      const decoded = decodeURIComponent(path.split(/[?#]/)[0]);
      return /(^|\/)\.\.(\/|$)|\\|^\//.test(decoded) ? "" : path;
    } catch { return ""; }
  }
  const model = window.CAREER_SITE || {};
  const site = model.site || {};
  const seen = new Set();
  const projects = (Array.isArray(model.projects) ? model.projects : []).filter(p => {
    if (!p || !str(p.title) || !str(p.id) || seen.has(p.id)) return false;
    seen.add(p.id);
    return true;
  });
  const caseHref = p => "#pw-case-" + encodeURIComponent(p.id);
  const home = find("[data-home]");
  const detail = find("[data-detail]");
  const siteNav = find("[data-site-nav]");
  const menuToggle = find("[data-menu-toggle]");
  const menuDialog = find("[data-menu-dialog]");
  const stage = find(".stage");
  const poster = find("[data-poster]");
  const cover = find("[data-cover]");
  const viewer = find("[data-viewer]");
  const full = find("[data-full]");
  const canvas = find(".canvas");
  const name = str(site.name);
  const byline = name || "游戏策划作品集";
  const homeTitle = name ? name + "的游戏策划作品集" : byline;
  const bilingualName = name.match(/^(.+?[\u3400-\u9fff]|[\u3400-\u9fff])\s+([A-Za-z][A-Za-z .'-]*)$/u);
  const heroName = find("[data-hero-name]");
  if (bilingualName) {
    heroName.append(el("span", "", bilingualName[1]), renderEnglishName(bilingualName[2]));
  } else heroName.textContent = byline;
  const direction = find("[data-heading]");
  const bio = find("[data-bio]");
  direction.textContent = str(site.headline);
  bio.textContent = str(site.about);
  direction.hidden = !direction.textContent;
  bio.hidden = !bio.textContent;
  find(".cover-intro").hidden = direction.hidden && bio.hidden;
  layoutDirection(direction);
  function layoutDirection(heading) {
    const line = heading?.textContent || '';
    const parts = line.match(/^(.+?)(\s*·\s*)(.+)$/);
    if (!parts) return;

    const span = (className, text) => {
      const element = document.createElement('span');
      element.className = className;
      element.textContent = text;
      return element;
    };
    const focus = span('role-focus', '');
    for (const part of parts[3].split(/(\s*\/\s*)/)) {
      focus.append(part.includes('/') ? span('role-slash', part) : part);
    }
    const desktop = matchMedia('(min-width: 861px)');
    function render() {
      if (desktop.matches) {
        heading.replaceChildren(span('role-name', parts[1]), span('role-divider', parts[2]), focus);
      } else {
        heading.textContent = line;
      }
    }
    desktop.addEventListener('change', render);
    render();
  }
  const mail = str(site.email);
  const resume = externalUrl(site.resumeUrl) || mediaPath(site.resumeUrl);
  const contact = find("[data-contact]");
  const contactSection = find("#pw-contact");
  if (/^[^\s@?&#<>]+@[^\s@?&#<>]+\.[^\s@?&#<>]+$/.test(mail)) {
    const link = el("a", "contact-email", mail);
    link.href = "mailto:" + mail;
    contact.append(link);
  }
  if (resume) {
    const link = el("a", "contact-resume", "查看公开简历");
    const arrow = el("span", "", "↗");
    arrow.setAttribute("aria-hidden", "true");
    link.append(arrow);
    link.href = resume;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    contact.append(link);
  }
  contactSection.hidden = contact.childElementCount === 0;
  find("[data-contact-link]").hidden = contactSection.hidden;
  viewer.querySelector("[data-close]").onclick = () => viewer.close();
  for (const dialog of [viewer, menuDialog]) {
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientY < rect.top || event.clientY >= rect.bottom || event.clientX < rect.left || event.clientX >= rect.right) dialog.close();
    });
  }
  function setScale(real) {
    viewer.classList.toggle("real", real);
    find("[data-real]").setAttribute("aria-pressed", String(real));
    find("[data-fit]").setAttribute("aria-pressed", String(!real));
    canvas.scrollTo(0, 0);
  }
  function openImage(file, alt, options = {}) {
    find("#image-title").textContent = options.title || alt;
    full.alt = alt;
    find("[data-error]").hidden = true;
    full.src = file;
    const source = document.activeElement?.closest("[data-large],.art-button") || detail.querySelector(".cover-still");
    viewer.showModal();
    setScale(Boolean(options.real));
    zoomFrom(source);
    viewer.querySelector("[data-close]").focus();
  }
  function picture(file, caption, alt) {
    const fig = el("figure");
    const button = el("button", "art-button");
    button.type = "button";
    button.setAttribute("aria-label", "放大" + alt);
    const img = el("img");
    img.alt = alt;
    img.dataset.src = file;
    img.decoding = "async";
    img.addEventListener("error", () => button.replaceWith(el("p", "media-error", "图片暂时无法显示。")));
    button.append(img);
    button.onclick = () => openImage(file, alt);
    fig.append(button);
    if (caption) fig.append(el("figcaption", "", caption));
    return fig;
  }
  find("[data-fit]").onclick = () => setScale(false);
  find("[data-real]").onclick = () => setScale(true);
  full.onerror = () => { find("[data-error]").hidden = false; };
  let drag = null;
  canvas.addEventListener("pointerdown", event => {
    if (!viewer.classList.contains("real") || event.pointerType !== "mouse" || event.button !== 0) return;
    const r = canvas.getBoundingClientRect();
    if (event.clientX >= r.left + canvas.clientWidth || event.clientY >= r.top + canvas.clientHeight) return;
    drag = {x: event.clientX, y: event.clientY, left: canvas.scrollLeft, top: canvas.scrollTop};
    canvas.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  canvas.addEventListener("pointermove", event => {
    if (drag) canvas.scrollTo(drag.left + drag.x - event.clientX, drag.top + drag.y - event.clientY);
  });
  canvas.addEventListener("lostpointercapture", () => { drag = null; });

  const num = n => String(n).padStart(2, "0");
  const count = find("[data-count]");
  const isDemo = p => p.kind === "demo";
  const projectGroup = find("#pw-projects");
  const demoGroup = find("#pw-demos");
  const rows = new Map();
  const indexOrder = [];
  // 首页优先使用已公开的实机图。作品资料更换原图后，旧的对应关系自动失效。
  function homeImage(p, file, caption) {
    const key = str(file).replace(/^media\//, "");
    const alternate = p.entry?.homeImages?.[key];
    if (!alternate) return {file:mediaPath(file), caption};
    const preview = p.entry.previews?.[alternate[0]] || alternate[0];
    return {file:mediaPath("media/" + p.entry.folder + "/" + preview), caption:alternate[1]};
  }
  function serialNumber(demo, i, total, className) {
    const node = el("span",className);
    node.setAttribute("aria-hidden","true");
    node.append(el("span","prefix",demo ? "D" : "P"),el("span","period","."),el("span","digits",num(i+1)));
    node.style.setProperty("--sections",total);
    node.style.setProperty("--position",i);
    return node;
  }
  // Browser-native lazy loading still fetches several screens ahead.
  // Restrict the initial downloads to the current page and its next 160px.
  function requestImage(img) {
    if (!img.dataset.src) return;
    img.src = img.dataset.src;
    delete img.dataset.src;
  }
  const nearView = typeof IntersectionObserver === "function" ? new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting || !target.isConnected || target.closest("[hidden]")) continue;
      nearView.unobserve(target);
      requestImage(target);
    }
  }, {rootMargin: "160px 0px"}) : null;

  function watchImages(page) {
    nearView?.disconnect();
    for (const img of page.querySelectorAll("img[data-src]")) {
      if (nearView) nearView.observe(img);
      else requestImage(img);
    }
  }

  function indexRow(p, i, total) {
    const demo = isDemo(p);
    const link = el("a", demo ? "index-row demo-row" : "index-row");
    link.href = caseHref(p);
    link.setAttribute("aria-label", "查看" + p.title + (demo ? " Demo" : "案例"));
    link.append(serialNumber(demo,i,total,"row-num"));
    const path = homeImage(p,p.cover,p.caption).file;
    if (path) {
      const thumb = el("div", "thumb");
      const img = el("img");
      img.alt = "";
      img.decoding = "async";
      img.dataset.src = path;
      img.onerror = () => { thumb.remove(); link.classList.add("no-thumb"); };
      thumb.append(img);
      link.append(thumb);
    } else link.classList.add("no-thumb");
    const text = el("div", "row-text");
    text.append(el("span", "row-title", p.title));
    if (p.period) text.append(el("span", "row-period", p.period.replace(/\s+-\s+/g, "—")));
    if (!demo && p.role) text.append(el("span", "row-role", p.role));
    if (p.category) text.append(el("span", "mobile-kind", p.category));
    link.append(text, el("span", "row-kind", p.category), el("span", "jump", "↗"));
    return link;
  }
  function renderGroup(section, entries, list, label) {
    if (!entries.length) return;
    section.hidden = false;
    const shortcut = el("a");
    shortcut.href = "#" + section.id;
    shortcut.append(el("strong", "", String(entries.length)), label);
    if (count.childElementCount) {
      const separator = el("span", "", "/");
      separator.setAttribute("aria-hidden", "true");
      count.append(separator);
    }
    count.append(shortcut);
    entries.forEach((p, i) => {
      const row = indexRow(p, i, entries.length);
      row.addEventListener("click", event => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        history.replaceState({...history.state, pwIndexReturn: p.id}, "");
      });
      rows.set(p, row);
      indexOrder.push(p);
      list.append(row);
    });
  }
  renderGroup(projectGroup, projects.filter(p => !isDemo(p)), find("[data-list]"), " 个项目");
  renderGroup(demoGroup, projects.filter(isDemo), find("[data-demo-list]"), " 个 Demo");
  find("[data-empty]").hidden = projects.length > 0;
  count.hidden = projects.length === 0;

  function gameplayShots(project) {
    if (Array.isArray(project.screenshots)) return project.screenshots;
    const media = [{file: project.cover, caption: project.caption}, ...(Array.isArray(project.gallery) ? project.gallery : [])];
    return media.filter(item => {
      const caption = str(item?.caption);
      return /实机|试玩(?:原型)?画面|gameplay/i.test(caption) && !/示意|宣传|海报|概念|渲染|流程图/.test(caption);
    });
  }
  const frames = projects.flatMap(project => {
    const files = new Set();
    const entries = [];
    for (const shot of gameplayShots(project)) {
      const {file,caption} = homeImage(project,shot?.file,shot?.caption);
      if (!file || files.has(file)) continue;
      files.add(file);
      entries.push({project, file, caption: str(caption) || project.title + "实机截图"});
    }
    return entries;
  });
  const picks = find("[data-reel-picks]");
  const caption = find("[data-reel-caption]");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let slide = 0;
  let timer;
  let visible = true;
  const choices = frames.map((frame, index) => {
    const button = el("button", "reel-pick", num(index + 1));
    button.type = "button";
    button.setAttribute("aria-label", "第 " + (index + 1) + " 张，" + frame.project.title + "，" + frame.caption);
    button.onclick = () => selectFrame(index);
    picks.append(button);
    return button;
  });
  stage.hidden = !frames.length;
  find("[data-reel-controls]").hidden = frames.length < 2;

  // 计时与页码下划线共用同一个剩余时长，暂停后从原处接续。
  const slidePeriod = 3000;
  const ease = "cubic-bezier(.2,.77,.19,1)";
  const finePointer = matchMedia("(pointer:fine) and (hover:hover)");
  const canAnimateBar = typeof KeyframeEffect !== "undefined" && "pseudoElement" in KeyframeEffect.prototype;
  let remaining = slidePeriod;
  let startedAt = null;
  let progress = null;
  let aheadTimer;
  let ahead;
  let overStage = false;
  let touching = false;

  function stopClock(reset = false) {
    clearTimeout(timer);
    clearTimeout(aheadTimer);
    if (startedAt !== null) {
      remaining = Math.max(0, remaining - (performance.now() - startedAt));
      startedAt = null;
    }
    progress?.pause();
    if (reset || motion.matches) {
      progress?.cancel();
      progress = null;
      remaining = slidePeriod;
    }
  }

  function schedule() {
    stopClock();
    const keyboardFocus = stage.querySelector(":focus-visible");
    caption.setAttribute("aria-live", motion.matches || keyboardFocus ? "polite" : "off");
    if (motion.matches || keyboardFocus || frames.length < 2 || !visible || document.hidden ||
        home.hidden || viewer.open || menuDialog.open || touching || overStage || !cover.complete) return;
    // Warm at most one frame, only while autoplay is running.
    const next = frames[(slide + 1) % frames.length].file;
    if (!navigator.connection?.saveData && ahead?.getAttribute("src") !== next) {
      aheadTimer = setTimeout(() => {
        ahead = new Image();
        ahead.fetchPriority = "low";
        ahead.src = next;
      }, Math.min(1100, remaining / 2));
    }
    startedAt = performance.now();
    if (canAnimateBar) {
      progress ??= choices[slide].animate([{transform:"scaleX(0)"}, {transform:"scaleX(1)"}],
        {duration:slidePeriod, pseudoElement:"::after", fill:"both"});
      progress.currentTime = slidePeriod - remaining;
      progress.play();
    }
    timer = setTimeout(() => {
      paintSlide(slide + 1, true);
      schedule();
    }, remaining);
  }

  // 等新图解码后才移走上一张。快速连点时，只保留最后一次切换。
  function prepareChange(next, animate) {
    stopClock(true);
    poster.querySelector(".fx-outgoing")?.remove();
    if (!animate || motion.matches || next === slide || !cover.complete || !cover.naturalWidth) return;
    const forward = (slide === frames.length - 1 && next === 0) ||
      (next > slide && !(slide === 0 && next === frames.length - 1));
    const previous = cover.cloneNode(false);
    previous.removeAttribute("data-cover");
    previous.className = "fx-outgoing";
    previous.alt = "";
    previous.setAttribute("aria-hidden", "true");
    poster.append(previous);
    queueMicrotask(async () => {
      try {
        await cover.decode();
        if (!previous.isConnected || motion.matches || home.hidden) return;
        const end = forward ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)";
        const wipe = previous.animate([{clipPath:"inset(0 0 0 0)"}, {clipPath:end}],
          {duration:390, easing:ease, fill:"both"});
        caption.querySelector("a")?.animate([{opacity:.45, translate:"0 4px"}, {opacity:1, translate:"0 0"}],
          {duration:235, easing:ease});
        await wipe.finished;
      } catch {
        // 连续切图会中断解码，实际图片加载失败由 cover.onerror 处理。
      } finally {
        previous.remove();
      }
    });
  }

  function zoomFrom(source) {
    if (!source || motion.matches) return;
    const r = source.getBoundingClientRect();
    const v = viewer.getBoundingClientRect();
    const x = r.left + r.width / 2 - v.left - v.width / 2;
    const y = r.top + r.height / 2 - v.top - v.height / 2;
    const factor = Math.min(.92, Math.max(.36, Math.min(r.width / v.width, r.height / v.height)));
    viewer.animate([{opacity:.2, transform:"translate(" + x + "px," + y + "px) scale(" + factor + ")"},
      {opacity:1, transform:"none"}], {duration:275, easing:ease});
  }

  // 网格与大编号向相反方向轻移。鼠标停止或离开后，插值完成即停止请求帧。
  const lights = new Map();
  let lightFrame = 0;
  function requestLight() {
    if (!lightFrame) lightFrame = requestAnimationFrame(renderLight);
  }
  function renderLight() {
    lightFrame = 0;
    for (const [box, pos] of lights) {
      pos.x += (pos.tx - pos.x) * .16;
      pos.y += (pos.ty - pos.y) * .16;
      const set = (key, value) => box.style.setProperty("--fx-" + key, value);
      set("x", (50 + 50 * pos.x).toFixed(1) + "%");
      set("y", (50 + 50 * pos.y).toFixed(1) + "%");
      set("grid-x", (2.6 * pos.x).toFixed(2) + "px");
      set("grid-y", (2.2 * pos.y).toFixed(2) + "px");
      set("num-x", (-10 * pos.x).toFixed(2) + "px");
      set("num-y", (-7 * pos.y).toFixed(2) + "px");
      if (Math.abs(pos.tx - pos.x) + Math.abs(pos.ty - pos.y) > .002) {
        requestLight();
      } else if (!box.hasAttribute("data-lit")) {
        for (const k of ["x","y","grid-x","grid-y","num-x","num-y"]) box.style.removeProperty("--fx-" + k);
        lights.delete(box);
      }
    }
  }
  function resetLight(box) {
    box.removeAttribute("data-lit");
    const pos = lights.get(box);
    if (pos) {
      pos.tx = pos.ty = 0;
      requestLight();
    }
  }
  function clearLights() {
    for (const box of lights.keys()) resetLight(box);
  }
  document.addEventListener("pointermove", event => {
    if (!finePointer.matches || motion.matches || event.pointerType !== "mouse") return;
    const box = event.target.closest(".spotlight,.contact-section");
    const frame = event.target.closest(".thumb,.reel-frame,.document-image");
    const bounds = frame?.getBoundingClientRect();
    if (box) {
      const r = box.getBoundingClientRect();
      if (!lights.has(box)) lights.set(box, {x:0, y:0, tx:0, ty:0});
      const pos = lights.get(box);
      pos.tx = 2 * (event.clientX - r.left) / r.width - 1;
      pos.ty = 2 * (event.clientY - r.top) / r.height - 1;
      if (!box.hasAttribute("data-lit")) box.setAttribute("data-lit", "");
      requestLight();
    }
    if (frame) {
      const x = event.clientX - bounds.left;
      frame.style.setProperty("--fx-edge-x", x + "px");
      frame.style.setProperty("--fx-edge-y", (event.clientY - bounds.top) + "px");
      frame.style.setProperty("--fx-shift", ((.5 - x / bounds.width) * 10).toFixed(1) + "px");
    }
  }, {passive:true});
  document.addEventListener("pointerout", event => {
    const box = event.target.closest?.("[data-lit]");
    if (box && !box.contains(event.relatedTarget)) resetLight(box);
  }, {passive:true});
  finePointer.addEventListener("change", clearLights);
  motion.addEventListener("change", clearLights);
  for (const row of rows.values()) {
    row.addEventListener("pointerenter", event => {
      const r = row.getBoundingClientRect();
      const origin = 100 * (event.clientX - r.left) / r.width;
      row.style.setProperty("--fx-origin", Math.min(100, Math.max(0, origin)) + "%");
    });
  }
  for (const dialog of [viewer, menuDialog]) {
    new MutationObserver(schedule).observe(dialog, {attributes:true, attributeFilter:["open"]});
  }

  function paintSlide(index, animate) {
    if (!frames.length) return;
    const next = (index + frames.length) % frames.length;
    prepareChange(next, animate);
    slide = next;
    const frame = frames[slide];
    const alt = frame.caption;
    cover.alt = alt;
    cover.hidden = false;
    find("[data-reel-error]").hidden = true;
    cover.src = frame.file;
    const current = el("a");
    current.href = caseHref(frame.project);
    setDisplayTitle(current, frame.project.title);
    caption.replaceChildren(current);
    const period = str(frame.project.period).replace(/\s+-\s+/g,"—");
    stage.querySelector(".frame-meta").replaceChildren(el("span","",frame.project.category),el("span","",period));
    const ticks = stage.querySelector(".device-top");
    ticks.style.setProperty("--start",100*slide/frames.length+"%");
    ticks.style.setProperty("--finish",100*(slide+1)/frames.length+"%");
    poster.href = caseHref(frame.project);
    poster.setAttribute("aria-label", "查看项目：" + frame.project.title);
    choices.forEach((button, i) => {
      if (i === slide) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  }
  function selectFrame(index) {
    paintSlide(index, true);
    schedule();
  }
  find("[data-reel-prev]").addEventListener("click", () => selectFrame(slide - 1));
  find("[data-reel-next]").addEventListener("click", () => selectFrame(slide + 1));
  cover.addEventListener("load", schedule);
  cover.onerror = () => {
    cover.hidden = true;
    schedule();
    find("[data-reel-error]").hidden = false;
  };
  stage.addEventListener("keydown", event => {
    if (frames.length < 2 || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    selectFrame(slide + (event.key === "ArrowLeft" ? -1 : 1));
    if (picks.contains(event.target)) choices[slide].focus();
  });
  stage.addEventListener("focusin", schedule);
  stage.addEventListener("focusout", () => queueMicrotask(schedule));
  stage.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse") { overStage = true; schedule(); }
  });
  stage.addEventListener("pointerleave", event => {
    if (event.pointerType === "mouse") { overStage = false; schedule(); }
  });
  document.addEventListener("visibilitychange", schedule);
  motion.addEventListener("change", schedule);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(poster);
  }
  let startTouch = null;
  poster.addEventListener("touchstart", event => {
    touching = true;
    stopClock();
    const touch = event.touches[0];
    startTouch = event.touches.length === 1 ? {x: touch.clientX, y: touch.clientY} : null;
  }, {passive: true});
  poster.addEventListener("touchend", event => {
    if (startTouch && frames.length > 1) {
      const touch = event.changedTouches[0];
      const dx = touch.clientX - startTouch.x;
      if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(touch.clientY - startTouch.y)) {
        if (event.cancelable) event.preventDefault();
        paintSlide(slide + (dx < 0 ? 1 : -1), true);
      }
    }
    startTouch = null;
    touching = false;
    schedule();
  }, {passive: false});
  poster.addEventListener("touchcancel", () => { startTouch = null; touching = false; schedule(); });

  function resourceLinks(p) {
    const resources = el("nav", "case-resources");
    resources.setAttribute("aria-label", "项目资料");
    const documentHref = externalUrl(p.document) || mediaPath(p.document);
    for (const [label, url] of [[p.documentLabel || "项目文档", documentHref], ["作品链接", externalUrl(p.link)]]) {
      if (!url) continue;
      const link = el("a", "", label + " ↗");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      resources.append(link);
    }
    return resources;
  }

  function renderCase(p) {
    if (p.entry && typeof window.showProject === "function") {
      window.showProject(p,detail,openImage);
      // The editor can supply extra notes, galleries and shared files independently
      // of the curated article. Existing index images are already represented.
      if (str(p.pageText)) {
        const note = el("p", "case-authored", p.pageText);
        detail.querySelector(".entry-prose > p:nth-of-type(2)").after(note);
      }
      const section = detail.querySelector(".showcase .shell");
      const supplemental = el("div","case-gallery additional-shots");
      for (const item of p.gallery || []) {
        const file = mediaPath(item.file);
        if (file && !p.entry.indexImages.includes(file.replace(/^media\//,""))) {
          supplemental.append(picture(file,item.caption,item.caption||p.title));
        }
      }
      if (supplemental.childElementCount) section.append(supplemental);
      const resources = resourceLinks(p);
      if (resources.childElementCount) section.append(resources);
      return;
    }
    const back = el("a", "case-back", "← 返回作品索引");
    back.href = isDemo(p) ? "#pw-demos" : "#pw-works";
    const article = el("article", "case-page shell");
    const lead = el("header", "case-lead");
    const intro = el("div", "case-intro");
    const peers = indexOrder.filter(a => isDemo(a) === isDemo(p));
    const index = peers.indexOf(p);
    const folio = el("span","folio",num(index+1));
    folio.setAttribute("aria-hidden","true");
    intro.append(folio, serialNumber(isDemo(p),index,peers.length,"project-stamp"));
    const plane = el("span","draft-plane");
    plane.setAttribute("aria-hidden","true");
    lead.append(plane);
    const independentText = typeof p.pageText === "string";
    if (!independentText && p.category) intro.append(el("p", "case-category", p.category));

    const title = el("h1", "case-title");
    setDisplayTitle(title, str(p.title));
    if (Array.from(title.textContent).length > 4) article.classList.add("long-title");
    title.tabIndex = -1;
    title.dataset.detailTitle = "";
    intro.append(title);
    if (independentText) {
      if (str(p.pageText)) intro.append(el("p", "case-summary case-authored", p.pageText));
    } else if (p.summary) intro.append(el("p", "case-summary", p.summary));
    const facts = el("dl", "case-facts");
    for (const [label, value] of [["职责", p.role], ["时间", p.period]]) {
      if (value) facts.append(el("dt", "", label), el("dd", "", value));
    }
    if (!independentText && facts.childElementCount) intro.append(facts);
    lead.append(intro);
    const cover = mediaPath(p.cover);
    if (cover) {
      const fig = picture(cover, independentText ? "" : p.caption, p.caption || p.title);
      fig.classList.add("case-cover");
      const corners = el("span","register corners");
      corners.setAttribute("aria-hidden","true");
      fig.append(corners);
      lead.append(fig);
    } else lead.classList.add("type-only");
    article.append(back, lead);

    const spread = el("div", "case-spread");
    const notes = el("section", "case-notes");
    const paragraphs = (p.work || "").split(/\r\n|[\r\n]/u).map(line => line.trim()).filter(Boolean);
    if (paragraphs.length) {
      notes.append(el("h2", "", "设计笔记"));
      for (const line of paragraphs) {
        const colon = line.indexOf("：");
        if (colon > 0 && line.slice(colon + 1).trim()) {
          const group = el("div", "case-note");
          const label = line.slice(0, colon).trim();
          group.append(el("h3", "", label), el("p", "", line.slice(colon + 1).trim()));
          notes.append(group);
        } else {
          notes.append(el("p", "case-note", line));
        }
      }
      spread.append(notes);
    }
    const evidence = el("section", "case-evidence");
    const gallery = el("div", "case-gallery");
    for (const item of p.gallery || []) {
      const file = mediaPath(item.file);
      if (file) gallery.append(picture(file, independentText ? "" : item.caption, item.caption || p.title));
    }
    if (gallery.childElementCount) {
      if (!independentText) evidence.append(el("h2", "", "实机与过程"));
      evidence.append(gallery);
      spread.append(evidence);
    }
    if (spread.childElementCount) article.append(spread);

    const resources = resourceLinks(p);
    if (resources.childElementCount) article.append(resources);
    if (peers.length > 1) {
      const adjacent = el("nav", "case-adjacent");
      adjacent.setAttribute("aria-label", "相邻作品");
      for (const [step, label] of [[-1, "← 上一件作品"], [1, "下一件作品 →"]]) {
        const other = peers[(index + step + peers.length) % peers.length];
        const link = el("a", "case-adjacent-link");
        link.href = caseHref(other);
        link.dataset.ref = (isDemo(other) ? "D." : "P.") + num(peers.indexOf(other)+1);
        link.append(el("span", "", label), el("strong", "", other.title));
        adjacent.append(link);
      }
      article.append(adjacent);
    }
    detail.replaceChildren(article);
  }


  const historySection = find("#pw-history");
  function renderExperience(experience) {
    const timeline = find("[data-education]");
    for (const school of experience.education || []) {
      if (!str(school?.title)) continue;
      const group = el("li", "education-stage");
      if (str(school.period)) group.append(el("p", "education-period", school.period));
      const heading = el("h3", "education-school", school.title);
      if (str(school.degree)) heading.append(el("span", "education-degree", school.degree));
      group.append(heading);
      const entries = el("ul", "education-entries");
      for (const entry of school.items || []) {
        if (!str(entry?.title)) continue;
        const item = el("li");
        const label = el("h4");
        const project = projects.find(p => p.id === entry.projectId);
        if (project) {
          const link = el("a", "", entry.title);
          link.href = caseHref(project);
          label.append(link);
        } else label.textContent = entry.title;
        const meta = [str(entry.kind), str(entry.period)].filter(Boolean).join(" · ");
        item.append(label);
        if (meta) item.append(el("p", "education-entry-meta", meta));
        entries.append(item);
      }
      if (entries.childElementCount) group.append(entries);
      timeline.append(group);
    }
    const strengths = find("[data-strengths]");
    for (const value of experience.strengths || []) {
      if (str(value)) strengths.append(el("li", "", value));
    }
    strengths.hidden = !strengths.childElementCount;
    const skills = find("[data-skills]");
    for (const skill of experience.skills || []) {
      if (!str(skill?.label) || !str(skill.value)) continue;
      const row = el("div");
      row.append(el("dt", "", skill.label), el("dd", "", skill.value));
      skills.append(row);
    }
    timeline.hidden = !timeline.childElementCount;
    skills.hidden = !skills.childElementCount;
    const card = skills.closest("aside");
    card.hidden = strengths.hidden && skills.hidden;
    historySection.hidden = timeline.hidden && card.hidden;
    find("[data-history-link]").hidden = historySection.hidden;
  }
  renderExperience(model.experience || {});

  const inlineNav = find("[data-inline-nav]");
  const homeHeader = find(".home-header");
  const menuSlot = find("[data-menu-slot]");
  function restoreInlineNav() {
    if (menuDialog.open || siteNav.parentElement === inlineNav) return;
    inlineNav.append(siteNav);
    homeHeader.style.minBlockSize = "";
    menuToggle.setAttribute("aria-expanded", "false");
  }
  function closeMenu() {
    if (menuDialog.open) menuDialog.close();
    restoreInlineNav();
  }
  menuToggle.addEventListener("click", () => {
    if (!homeHeader.hidden) homeHeader.style.minBlockSize = homeHeader.getBoundingClientRect().height + "px";
    menuSlot.append(siteNav);
    menuToggle.focus({preventScroll: true});
    menuDialog.showModal();
    menuToggle.setAttribute("aria-expanded", "true");
  });
  find("[data-menu-close]").addEventListener("click", closeMenu);
  menuDialog.addEventListener("close", restoreInlineNav);
  siteNav.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    closeMenu();
    if (link.hash === location.hash) route(true);
    else location.hash = link.hash;
  });

  const navSections = Array.from(siteNav.querySelectorAll("a[href]"), link => ({link, section:find(link.hash)}));
  let navFrame = 0;
  function updateCurrentSection() {
    navFrame = 0;
    const inlineVisible = !homeHeader.hidden && homeHeader.getBoundingClientRect().bottom > 0;
    if (inlineVisible && !menuToggle.hidden) {
      closeMenu();
      if (document.activeElement === menuToggle) siteNav.querySelector('a[href="#pw-works"]').focus({preventScroll: true});
    }
    menuToggle.hidden = inlineVisible;
    const visible = navSections.filter(({section}) => !section.hidden);
    let id = "pw-works";
    if (detail.hidden) {
      const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const threshold = Math.min(window.innerHeight / 4, 160);
      const current = atBottom ? visible.at(-1) : visible.filter(({section}) => section.getBoundingClientRect().top <= threshold).at(-1);
      id = current?.section.id || "pw-intro";
    }
    for (const {link, section} of navSections) {
      if (section.id === id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
  function scheduleSectionUpdate() {
    if (!navFrame) navFrame = requestAnimationFrame(updateCurrentSection);
  }
  window.addEventListener("scroll", scheduleSectionUpdate, {passive: true});
  window.addEventListener("resize", scheduleSectionUpdate);
  window.addEventListener("load", scheduleSectionUpdate);

  function route(interactive) {
    const hash = location.hash;
    let id = "";
    if (hash.startsWith("#pw-case-")) {
      try { id = decodeURIComponent(hash.slice(9)); } catch { /* Fall back to the index. */ }
    }
    const p = projects.find(project => project.id === id);
    if (viewer.open) viewer.close();
    closeMenu();
    const wasCase = !detail.hidden;
    detail.querySelectorAll("video").forEach(video => video.pause());
    homeHeader.hidden = Boolean(p && !p.entry);
    home.hidden = Boolean(p);
    detail.hidden = !p;
    clearLights();
    if (p) overStage = touching = false;
    else if (frames.length && cover.getAttribute("src") !== frames[slide].file) paintSlide(slide, false);
    schedule();
    scheduleSectionUpdate();
    if (p) {
      if (frames[slide]?.project !== p) {
        const index = frames.findIndex(frame => frame.project === p);
        if (index >= 0) { stopClock(true); slide = index; }
      }
      renderCase(p);
      watchImages(detail);
      document.title = p.title + " · " + homeTitle;
      window.scrollTo(0, 0);
      if (interactive) detail.querySelector("h1").focus({preventScroll: true});
      return;
    }
    watchImages(home);
    document.title = homeTitle;
    const returnProject = wasCase && projects.find(project => project.id === history.state?.pwIndexReturn);
    if (returnProject) {
      const row = rows.get(returnProject);
      row.focus({preventScroll: true});
      row.scrollIntoView({block: "center"});
      return;
    }
    if (hash === "#pw-history" && !historySection.hidden) {
      if (interactive) find("#education-title").focus({preventScroll: true});
      historySection.scrollIntoView();
      return;
    }
    const group = hash === "#pw-demos" ? demoGroup : hash === "#pw-projects" ? projectGroup : null;
    if (group && !group.hidden) {
      if (interactive) group.querySelector("h3").focus({preventScroll: true});
      group.scrollIntoView();
      return;
    }
    const showIndex = group || ["#pw-works", "#pw-history"].includes(hash) || hash.startsWith("#pw-case-");
    if (showIndex) {
      if (interactive) find("#index-title").focus({preventScroll: true});
      find("#pw-works").scrollIntoView();
    } else if (hash === "#pw-contact" && !contactSection.hidden) {
      if (interactive) find("#contact-title").focus({preventScroll: true});
      contactSection.scrollIntoView();
    } else if (interactive || hash === "#pw-intro") {
      if (interactive) find("#intro-title").focus({preventScroll: true});
      window.scrollTo(0, 0);
    }
  }
  window.addEventListener("hashchange", () => route(true));
  route(false);
})();
