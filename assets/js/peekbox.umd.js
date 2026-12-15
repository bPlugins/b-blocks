/*! Peekbox v1.1.1 | MIT License | (c) bPlugins | Source: https://github.com/bPlugins/peekbox */
(function(w) {
	if (w) w.__peekboxPrevious = w.Peekbox;
})(typeof window !== "undefined" ? window : null);
(function(global, factory) {
	typeof exports === "object" && typeof module !== "undefined" ? factory(exports) : typeof define === "function" && define.amd ? define(["exports"], factory) : (global = typeof globalThis !== "undefined" ? globalThis : global || self, factory(global.Peekbox = {}));
})(this, function(exports) {
	Object.defineProperties(exports, {
		__esModule: { value: true },
		[Symbol.toStringTag]: { value: "Module" }
	});
	// src/core/Emitter.js
	/**
	* Event handling shared by Peekbox and Slider.
	* Listeners receive the instance first: on('change', (viewer, item) => …).
	*/
	var Emitter = class {
		#listeners = /* @__PURE__ */ new Map();
		/** Listen to one event or several ('open close') or '*' for every event. Returns an "off" function. */
		on(names, listener) {
			if (typeof listener !== "function") return () => {};
			for (const name of String(names).split(/\s+/).filter(Boolean)) {
				if (!this.#listeners.has(name)) this.#listeners.set(name, /* @__PURE__ */ new Set());
				this.#listeners.get(name).add(listener);
			}
			return () => this.off(names, listener);
		}
		/** Listen once. */
		once(names, listener) {
			const off = this.on(names, (...args) => {
				off();
				listener(...args);
			});
			return off;
		}
		/** Remove a listener; without one, remove every listener for those events. */
		off(names, listener) {
			for (const name of String(names).split(/\s+/).filter(Boolean)) if (listener) this.#listeners.get(name)?.delete(listener);
			else this.#listeners.delete(name);
		}
		/** Remove every listener. */
		clear() {
			this.#listeners.clear();
		}
		/** Call the listeners. A listener that throws is reported and does not stop the others. */
		emit(name, ...args) {
			const run = (set, withName) => {
				for (const listener of [...set || []]) try {
					if (withName) listener(this, name, ...args);
					else listener(this, ...args);
				} catch (error) {
					setTimeout(() => {
						throw error;
					});
				}
			};
			run(this.#listeners.get(name), false);
			run(this.#listeners.get("*"), true);
		}
		/** Add listeners from an { event: fn } object (the `on` option). */
		listen(map) {
			if (!map || typeof map !== "object") return;
			for (const [name, listener] of Object.entries(map)) this.on(name, listener);
		}
	};
	// src/core/icons.js
	/** Line icons on a 24px grid; colour and stroke come from CSS (currentColor). */
	var svg = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
	var icons = {
		close: svg("<path d=\"M6 6l12 12M18 6L6 18\"/>"),
		prev: svg("<path d=\"M14.5 5.5L8 12l6.5 6.5\"/>"),
		next: svg("<path d=\"M9.5 5.5L16 12l-6.5 6.5\"/>"),
		zoomIn: svg("<circle cx=\"10.5\" cy=\"10.5\" r=\"6\"/><path d=\"M15 15l5 5M8 10.5h5M10.5 8v5\"/>"),
		zoomOut: svg("<circle cx=\"10.5\" cy=\"10.5\" r=\"6\"/><path d=\"M15 15l5 5M8 10.5h5\"/>"),
		actualSize: svg("<rect x=\"3.5\" y=\"5\" width=\"17\" height=\"14\" rx=\"2\"/><path d=\"M8 10l1.5-1v6M14.5 10l1.5-1v6M12 11v.01M12 14v.01\"/>"),
		rotateLeft: svg("<path d=\"M4.5 9.5A8 8 0 1 1 6 16.5\"/><path d=\"M4 4.5v5h5\"/>"),
		rotateRight: svg("<path d=\"M19.5 9.5A8 8 0 1 0 18 16.5\"/><path d=\"M20 4.5v5h-5\"/>"),
		flipH: svg("<path d=\"M12 3v18M9 6.5L4 17h5zM15 6.5L20 17h-5z\"/>"),
		flipV: svg("<path d=\"M3 12h18M6.5 9L17 4v5zM6.5 15L17 20v-5z\"/>"),
		zoom: svg("<circle cx=\"10.5\" cy=\"10.5\" r=\"6\"/><path d=\"M15 15l5 5M10.5 7.5v6M8.5 9.5l2-2 2 2\"/>"),
		reset: svg("<path d=\"M4.5 12A7.5 7.5 0 1 0 7 6.4\"/><path d=\"M4.5 4v4.5H9\"/><circle cx=\"12\" cy=\"12\" r=\"1.6\"/>"),
		fullscreen: svg("<path d=\"M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5\"/>"),
		exitFullscreen: svg("<path d=\"M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5\"/>"),
		download: svg("<path d=\"M12 4v11M7 10.5l5 5 5-5M5 19.5h14\"/>"),
		play: svg("<path d=\"M8 5.5v13l10.5-6.5z\"/>"),
		pause: svg("<path d=\"M8.5 5.5v13M15.5 5.5v13\"/>"),
		thumbnails: svg("<rect x=\"3.5\" y=\"4\" width=\"17\" height=\"10\" rx=\"1.5\"/><path d=\"M4 18.5h3M10.5 18.5h3M17 18.5h3\"/>"),
		video: svg("<rect x=\"3.5\" y=\"5\" width=\"17\" height=\"14\" rx=\"2.5\"/><path d=\"M10 9.5v5l4.5-2.5z\"/>"),
		document: svg("<path d=\"M14 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8z\"/><path d=\"M14 3.5V8h4.5M9 12.5h6M9 16h6\"/>"),
		page: svg("<rect x=\"3.5\" y=\"4.5\" width=\"17\" height=\"15\" rx=\"2\"/><path d=\"M3.5 8.5h17\"/>")
	};
	// src/core/url.js
	/**
	* URL checks. Everything is decided on the parsed URL, never on the raw
	* string, so tricks like "java\tscript:" or "//evil.example" can't slip past.
	*/
	var DUMMY_BASE = "https://x.invalid/";
	/** Parse `value` (relative URLs allowed). Returns { url, value } or null. */
	function parseUrl(value) {
		if (typeof value !== "string") return null;
		const clean = value.replace(/^[\u0000- ]+|[\u0000- ]+$/g, "");
		if (!clean) return null;
		try {
			return {
				url: new URL(clean, DUMMY_BASE),
				value: clean
			};
		} catch {
			return null;
		}
	}
	var RASTER_DATA = /^data:image\/(?:png|jpe?g|gif|webp|avif)[;,]/i;
	/** A URL that is fine to load as media: http(s), relative, blob: or a raster data: image. */
	function isSafeUrl(value) {
		const parsed = parseUrl(value);
		if (!parsed) return false;
		const { protocol } = parsed.url;
		if (protocol === "http:" || protocol === "https:" || protocol === "blob:") return true;
		return protocol === "data:" && RASTER_DATA.test(parsed.value);
	}
	/** A URL that is fine for a download link: http(s), relative or a raster data: image. */
	function isSafeDownloadUrl(value) {
		const parsed = parseUrl(value);
		if (!parsed) return false;
		const { protocol } = parsed.url;
		if (protocol === "http:" || protocol === "https:") return true;
		return protocol === "data:" && RASTER_DATA.test(parsed.value);
	}
	/** Resolve `value` against the page (or `base`). Returns '' for unparsable input. */
	function resolveUrl(value, base) {
		try {
			return new URL(value, base || (typeof document !== "undefined" ? document.baseURI : DUMMY_BASE)).href;
		} catch {
			return "";
		}
	}
	/** True when `value` points at the page's own origin. */
	function isSameOrigin(value, base) {
		if (typeof location === "undefined") return false;
		const href = resolveUrl(value, base);
		if (!href) return false;
		try {
			return new URL(href).origin === location.origin;
		} catch {
			return false;
		}
	}
	/**
	* Frames that items from page markup may load, as "host" or "host/path"
	* entries. Path entries match that path and anything below it.
	*/
	var DEFAULT_FRAME_HOSTS = [
		"www.youtube-nocookie.com/embed",
		"www.youtube.com/embed",
		"player.vimeo.com/video",
		"www.google.com/maps/embed",
		"maps.google.com/maps"
	];
	/**
	* May `value` be shown in an iframe? http(s) only; `hosts` is a list of
	* "host" / "host/path" entries or '*'. The page's own origin counts only with
	* `sameOrigin: true` or when it is listed (e.g. location.host).
	*/
	function isFrameAllowed(value, hosts = DEFAULT_FRAME_HOSTS, { sameOrigin = false } = {}) {
		const href = resolveUrl(value);
		if (!href) return false;
		let url;
		try {
			url = new URL(href);
		} catch {
			return false;
		}
		if (url.protocol !== "http:" && url.protocol !== "https:") return false;
		if (hosts === "*" || sameOrigin && isSameOrigin(href)) return true;
		const list = Array.isArray(hosts) ? hosts : [hosts];
		const host = url.hostname.toLowerCase();
		const hostWithPort = url.host.toLowerCase();
		return list.some((entry) => {
			if (entry === "*") return true;
			if (typeof entry !== "string" || !entry) return false;
			const slash = entry.indexOf("/");
			const entryHost = (slash === -1 ? entry : entry.slice(0, slash)).toLowerCase();
			if (entryHost !== host && entryHost !== hostWithPort) return false;
			if (slash === -1) return true;
			const path = entry.slice(slash).replace(/\/+$/, "");
			return url.pathname === path || url.pathname.startsWith(`${path}/`);
		});
	}
	var YT_HOSTS = /* @__PURE__ */ new Set([
		"youtube.com",
		"www.youtube.com",
		"m.youtube.com",
		"youtube-nocookie.com",
		"www.youtube-nocookie.com",
		"youtu.be"
	]);
	var VIMEO_HOSTS = /* @__PURE__ */ new Set([
		"vimeo.com",
		"www.vimeo.com",
		"player.vimeo.com"
	]);
	var ID = /^[\w-]{6,20}$/;
	/** Work out the YouTube or Vimeo video behind a link: { service, id, start } or null. */
	function videoService(value) {
		const parsed = parseUrl(value);
		if (!parsed || !/^https?:$/.test(parsed.url.protocol)) return null;
		const { url } = parsed;
		const host = url.hostname.toLowerCase();
		url.host.toLowerCase();
		const parts = url.pathname.split("/").filter(Boolean);
		if (YT_HOSTS.has(host)) {
			let id = "";
			if (host === "youtu.be") id = parts[0];
			else if (parts[0] === "watch") id = url.searchParams.get("v");
			else if ([
				"embed",
				"shorts",
				"live",
				"v"
			].includes(parts[0])) id = parts[1];
			if (!id || !ID.test(id)) return null;
			const t = url.searchParams.get("t") || url.searchParams.get("start") || "";
			const start = /^\d+$/.test(t) ? Number(t) : timeToSeconds(t);
			return {
				service: "youtube",
				id,
				start
			};
		}
		if (VIMEO_HOSTS.has(host)) {
			const numeric = parts.filter((p) => /^\d+$/.test(p));
			if (!numeric.length) return null;
			const at = parts.indexOf(numeric[0]);
			const hash = url.searchParams.get("h") || (/^[\da-f]{6,}$/i.test(parts[at + 1] || "") ? parts[at + 1] : "");
			return {
				service: "vimeo",
				id: numeric[0],
				hash,
				start: 0
			};
		}
		return null;
	}
	function timeToSeconds(text) {
		const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(text || "");
		if (!m || !text) return 0;
		return (Number(m[1]) || 0) * 3600 + (Number(m[2]) || 0) * 60 + (Number(m[3]) || 0);
	}
	/** The embed address for a YouTube / Vimeo video (privacy-friendly hosts). */
	function videoEmbedUrl(video, { autoplay = true } = {}) {
		if (!video) return "";
		if (video.service === "youtube") {
			const q = new URLSearchParams({
				rel: "0",
				playsinline: "1",
				enablejsapi: "1"
			});
			if (autoplay) q.set("autoplay", "1");
			if (video.start) q.set("start", String(video.start));
			return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}?${q}`;
		}
		if (video.service === "vimeo") {
			const q = new URLSearchParams({ dnt: "1" });
			if (video.hash) q.set("h", video.hash);
			if (autoplay) q.set("autoplay", "1");
			return `https://player.vimeo.com/video/${encodeURIComponent(video.id)}?${q}`;
		}
		return "";
	}
	var PLAYER_ORIGINS = {
		youtube: "https://www.youtube-nocookie.com",
		vimeo: "https://player.vimeo.com"
	};
	/** Pause a YouTube / Vimeo player in `frame`; the message goes only to that player's origin. */
	function pauseEmbeddedPlayer(frame, service) {
		const origin = PLAYER_ORIGINS[service];
		if (!origin || !frame?.contentWindow) return;
		const message = service === "youtube" ? JSON.stringify({
			event: "command",
			func: "pauseVideo",
			args: []
		}) : JSON.stringify({ method: "pause" });
		try {
			frame.contentWindow.postMessage(message, origin);
		} catch {}
	}
	// src/core/sanitize.js
	/**
	* A small allowlist HTML cleaner for HTML that comes from page markup
	* (data-caption, data-src with data-type="html"). In WordPress, authors who
	* may not post scripts can still write data-* attributes, so their HTML is
	* cleaned before it is shown. HTML passed in from JavaScript is trusted
	* unless the `sanitize` option says otherwise.
	*
	* Keeps text formatting, links, images and tables; drops scripts, event
	* handlers, inline styles, ids, forms, frames and unsafe URLs.
	*/
	/** Removed together with everything inside them. */
	var DROP = /* @__PURE__ */ new Set([
		"script",
		"style",
		"template",
		"iframe",
		"frame",
		"frameset",
		"object",
		"embed",
		"applet",
		"form",
		"input",
		"button",
		"textarea",
		"select",
		"option",
		"svg",
		"math",
		"base",
		"link",
		"meta",
		"noscript",
		"title",
		"head",
		"portal",
		"audio",
		"video"
	]);
	/** Kept with the listed attributes (plus SHARED). Any other tag is unwrapped: its text stays. */
	var KEEP = {
		a: [
			"href",
			"target",
			"rel"
		],
		abbr: [],
		b: [],
		bdi: [],
		bdo: [],
		blockquote: ["cite"],
		br: [],
		caption: [],
		cite: [],
		code: [],
		dd: [],
		del: [],
		div: [],
		dl: [],
		dt: [],
		em: [],
		figcaption: [],
		figure: [],
		h1: [],
		h2: [],
		h3: [],
		h4: [],
		h5: [],
		h6: [],
		hr: [],
		i: [],
		img: [
			"src",
			"alt",
			"width",
			"height",
			"loading",
			"decoding"
		],
		ins: [],
		kbd: [],
		li: [],
		mark: [],
		ol: ["start", "reversed"],
		p: [],
		pre: [],
		q: ["cite"],
		s: [],
		small: [],
		span: [],
		strong: [],
		sub: [],
		sup: [],
		table: [],
		tbody: [],
		td: ["colspan", "rowspan"],
		tfoot: [],
		th: [
			"colspan",
			"rowspan",
			"scope"
		],
		thead: [],
		time: ["datetime"],
		tr: [],
		u: [],
		ul: [],
		wbr: []
	};
	var SHARED = /* @__PURE__ */ new Set([
		"class",
		"title",
		"lang",
		"dir",
		"aria-label",
		"aria-hidden",
		"aria-describedby"
	]);
	var URL_ATTRS = /* @__PURE__ */ new Set([
		"href",
		"src",
		"cite"
	]);
	function urlAllowed(value, tag, name) {
		const parsed = parseUrl(value);
		if (!parsed) return false;
		const { protocol } = parsed.url;
		if (protocol === "http:" || protocol === "https:") return true;
		if (name === "href" && (protocol === "mailto:" || protocol === "tel:")) return true;
		return tag === "img" && name === "src" && /^data:image\/(?:png|jpe?g|gif|webp|avif)[;,]/i.test(parsed.value);
	}
	function clean(parent) {
		for (const node of [...parent.childNodes]) {
			if (node.nodeType === 3) continue;
			if (node.nodeType !== 1) {
				node.remove();
				continue;
			}
			const tag = node.localName;
			if (DROP.has(tag)) {
				node.remove();
				continue;
			}
			clean(node);
			const allowed = Object.prototype.hasOwnProperty.call(KEEP, tag) ? KEEP[tag] : null;
			if (!allowed) {
				node.replaceWith(...node.childNodes);
				continue;
			}
			for (const { name, value } of [...node.attributes]) if (!((SHARED.has(name) || allowed.includes(name)) && (!URL_ATTRS.has(name) || urlAllowed(value, tag, name)))) node.removeAttribute(name);
			if (tag === "a" && node.hasAttribute("target")) {
				const rel = new Set((node.getAttribute("rel") || "").split(/\s+/).filter(Boolean));
				rel.add("noopener");
				rel.add("noreferrer");
				node.setAttribute("rel", [...rel].join(" "));
			}
		}
	}
	/** Return a cleaned copy of the HTML string. */
	function sanitizeHtml(html) {
		if (html === null || html === void 0 || html === "" || typeof document === "undefined") return "";
		const holder = document.createElement("template");
		holder.innerHTML = String(html);
		clean(holder.content);
		return holder.innerHTML;
	}
	/**
	* Apply the `sanitize` option: 'markup' (default) cleans HTML that came from
	* page markup, true cleans all HTML, false trusts everything, and a function
	* (html, { item, field }) does its own cleaning.
	*/
	function cleanHtml(option, html, { item = null, field = "", fromMarkup = false } = {}) {
		if (typeof html !== "string" || html === "") return html;
		if (typeof option === "function") return String(option(html, {
			item,
			field
		}) ?? "");
		if (option === false) return html;
		if (option === true || fromMarkup) return sanitizeHtml(html);
		return html;
	}
	// src/core/dom.js
	/** Small DOM helpers shared by the lightbox and the slider. */
	var hasDOM = typeof window !== "undefined" && typeof document !== "undefined";
	/** Create an element: h('button', { class: 'x', type: 'button' }, child, 'text'). */
	function h(tag, attrs = {}, ...children) {
		const el = document.createElement(tag);
		for (const [name, value] of Object.entries(attrs)) {
			if (value === false || value === null || value === void 0) continue;
			if (name === "html") el.innerHTML = value;
			else if (name === "text") el.textContent = value;
			else el.setAttribute(name, value === true ? "" : String(value));
		}
		for (const child of children) {
			if (child === null || child === void 0 || child === false) continue;
			el.append(child);
		}
		return el;
	}
	/** Deep-merge plain objects; arrays and everything else are replaced. */
	function merge(target, ...sources) {
		for (const source of sources) {
			if (!isPlainObject(source)) continue;
			for (const [key, value] of Object.entries(source)) {
				if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
				if (isPlainObject(value)) target[key] = merge(isPlainObject(target[key]) ? { ...target[key] } : {}, value);
				else if (value !== void 0) target[key] = value;
			}
		}
		return target;
	}
	function isPlainObject(value) {
		if (!value || typeof value !== "object") return false;
		const proto = Object.getPrototypeOf(value);
		return proto === Object.prototype || proto === null;
	}
	/** Fill {name} placeholders. */
	function format(text, values = {}) {
		return String(text ?? "").replace(/\{(\w+)\}/g, (match, key) => key in values ? String(values[key]) : match);
	}
	function clamp(value, min, max) {
		return Math.min(Math.max(value, min), max);
	}
	var reducedMotion = () => hasDOM && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
	var FOCUSABLE = "a[href], area[href], button:not([disabled]), input:not([disabled]):not([type=\"hidden\"]), select:not([disabled]), textarea:not([disabled]), iframe, audio[controls], video[controls], [contenteditable]:not([contenteditable=\"false\"]), [tabindex]:not([tabindex=\"-1\"])";
	/** Take everything inside `root` out of (or back into) the tab order. */
	function setInert(root, inert) {
		if (!root) return;
		if ("inert" in root) {
			root.inert = inert;
			return;
		}
		for (const el of root.querySelectorAll(FOCUSABLE)) if (inert) {
			if (!el.hasAttribute("data-peekbox-tabindex")) el.setAttribute("data-peekbox-tabindex", el.getAttribute("tabindex") ?? "");
			el.setAttribute("tabindex", "-1");
		} else if (el.hasAttribute("data-peekbox-tabindex")) {
			const before = el.getAttribute("data-peekbox-tabindex");
			if (before === "") el.removeAttribute("tabindex");
			else el.setAttribute("tabindex", before);
			el.removeAttribute("data-peekbox-tabindex");
		}
	}
	var locks = 0;
	var saved = null;
	function lockScroll() {
		if (!hasDOM) return;
		if (locks++ > 0) return;
		const root = document.documentElement;
		const gap = window.innerWidth - root.clientWidth;
		saved = {
			overflow: root.style.overflow,
			paddingRight: document.body.style.paddingRight
		};
		root.style.overflow = "hidden";
		if (gap > 0) {
			const current = parseFloat(getComputedStyle(document.body).paddingRight) || 0;
			document.body.style.paddingRight = `${current + gap}px`;
		}
		root.classList.add("peekbox-locked");
	}
	function unlockScroll() {
		if (!hasDOM || locks === 0) return;
		if (--locks > 0) return;
		const root = document.documentElement;
		root.style.overflow = saved?.overflow || "";
		document.body.style.paddingRight = saved?.paddingRight || "";
		root.classList.remove("peekbox-locked");
		saved = null;
	}
	/** Wait for a CSS transition on `el` (or `fallback` ms, whichever comes first). */
	function afterTransition(el, fallback, done) {
		let finished = false;
		const finish = () => {
			if (finished) return;
			finished = true;
			el.removeEventListener("transitionend", onEnd);
			clearTimeout(timer);
			done();
		};
		const onEnd = (event) => {
			if (event.target === el) finish();
		};
		el.addEventListener("transitionend", onEnd);
		const timer = setTimeout(finish, fallback);
	}
	/** Text direction for an element: its own dir, the closest ancestor's, or the page's. */
	function directionOf(el) {
		const dir = (el?.closest?.("[dir]") || el?.ownerDocument?.documentElement || (hasDOM ? document.documentElement : null))?.getAttribute?.("dir");
		if (dir === "rtl" || dir === "ltr") return dir;
		if (el && hasDOM && el.ownerDocument?.defaultView) try {
			return el.ownerDocument.defaultView.getComputedStyle(el).direction === "rtl" ? "rtl" : "ltr";
		} catch {}
		return "ltr";
	}
	// src/lightbox/items.js
	/**
	* Turning triggers (links, buttons) and plain objects into gallery items.
	*
	* An item is { type, src, caption, thumb, alt, … }. `type` is one of
	* image, video, embed (YouTube / Vimeo), iframe, pdf, html, element.
	*/
	var IMAGE = /\.(avif|bmp|gif|ico|jpe?g|png|svg|webp)(?:[?#]|$)/i;
	var VIDEO = /\.(mp4|m4v|mov|ogv|webm)(?:[?#]|$)/i;
	var PDF = /\.pdf(?:[?#]|$)/i;
	var ELEMENT_ID$1 = /^#[A-Za-z_][\w:.-]*$/;
	var TYPES = /* @__PURE__ */ new Set([
		"image",
		"video",
		"embed",
		"iframe",
		"pdf",
		"html",
		"element"
	]);
	/** data-* attributes a trigger may use, mapped to item fields. */
	var ATTRS = {
		src: "src",
		type: "type",
		caption: "caption",
		thumb: "thumb",
		alt: "alt",
		download: "download",
		downloadName: "download-name",
		width: "width",
		height: "height",
		poster: "poster",
		srcset: "srcset",
		sizes: "sizes"
	};
	/** Read an item from a trigger element. */
	function itemFromElement(el) {
		const item = {
			trigger: el,
			fromMarkup: true
		};
		for (const [field, attr] of Object.entries(ATTRS)) {
			const value = el.getAttribute(`data-${attr}`);
			if (value !== null && value !== "") item[field] = value;
		}
		if (!item.src) {
			const href = el.getAttribute("href");
			if (href && href !== "#") item.src = href;
		}
		const img = el.querySelector?.("img");
		if (!item.thumb && img) item.thumb = img.currentSrc || img.getAttribute("src") || void 0;
		if (!item.alt && img?.alt) item.alt = img.alt;
		return item;
	}
	/** Work out the type of an item. */
	function detectType(item, fallback = "image") {
		const requested = typeof item.type === "string" ? item.type.toLowerCase() : "";
		const src = typeof item.src === "string" ? item.src.trim() : "";
		if (typeof item.html === "string" && !src) return "html";
		if (src && ELEMENT_ID$1.test(src) && (!requested || requested === "html" || requested === "element")) return "element";
		if (requested === "html") return "html";
		if ((!requested || requested === "video" || requested === "embed") && videoService(src)) return "embed";
		if (TYPES.has(requested) && requested !== "element" && requested !== "embed") return requested;
		if (!src) return "none";
		if (IMAGE.test(src)) return "image";
		if (VIDEO.test(src)) return "video";
		if (PDF.test(src)) return "pdf";
		return TYPES.has(fallback) ? fallback : "image";
	}
	/**
	* Normalise a list of elements and/or objects into items.
	* HTML (captions, html items) from markup is cleaned according to `sanitize`.
	*/
	function normalizeItems(list, { sanitize = "markup", defaultType = "image" } = {}) {
		const items = [];
		for (const entry of list) {
			let item;
			if (entry && entry.nodeType === 1) item = itemFromElement(entry);
			else if (isPlainObject(entry)) item = {
				...entry,
				fromMarkup: !!entry.fromMarkup
			};
			else if (typeof entry === "string") item = { src: entry };
			else continue;
			item.type = detectType(item, defaultType);
			if (item.type === "html" && typeof item.html !== "string") {
				item.html = typeof item.src === "string" ? item.src : "";
				delete item.src;
			}
			if (typeof item.html === "string") item.html = cleanHtml(sanitize, item.html, {
				item,
				field: "html",
				fromMarkup: item.fromMarkup
			});
			if (typeof item.caption === "string") item.caption = cleanHtml(sanitize, item.caption, {
				item,
				field: "caption",
				fromMarkup: item.fromMarkup
			});
			if (item.thumb && !isSafeUrl(item.thumb)) delete item.thumb;
			item.index = items.length;
			item.state = "idle";
			items.push(item);
		}
		return items;
	}
	// src/lightbox/ImageZoom.js
	/**
	* Zoom, pan, rotate and flip for one image inside a box.
	*
	* The image is laid out at its "fit" size (as large as fits the box, never
	* upscaled) and centred; zoom and pan are a CSS transform on top:
	*   translate(x, y) scale(s · flipX, s · flipY) rotate(r)
	* s = 1 is the fit size. Pan is limited so the image never leaves a gap
	* at an edge it could cover.
	*/
	var ImageZoom = class {
		constructor(box, img, { onChange } = {}) {
			this.box = box;
			this.img = img;
			this.onChange = onChange || (() => {});
			this.x = 0;
			this.y = 0;
			this.scale = 1;
			this.rotation = 0;
			this.flipX = 1;
			this.flipY = 1;
			this.fitW = 0;
			this.fitH = 0;
			this.layout();
		}
		get naturalWidth() {
			return this.img.naturalWidth || Number(this.img.getAttribute("width")) || this.box.clientWidth || 1;
		}
		get naturalHeight() {
			return this.img.naturalHeight || Number(this.img.getAttribute("height")) || this.box.clientHeight || 1;
		}
		/** Is the image turned on its side? */
		get sideways() {
			return Math.abs(this.rotation / 90) % 2 === 1;
		}
		/** Scale at which the image shows at its real pixel size. */
		get actualScale() {
			return this.fitW ? this.naturalWidth / this.fitW : 1;
		}
		/** Largest zoom allowed. */
		get maxScale() {
			return Math.max(this.actualScale, 1) * 2;
		}
		get isZoomed() {
			return this.scale > 1.01;
		}
		/** Can the image be shown larger than it is now? */
		get canZoomIn() {
			return this.scale < this.maxScale - .01;
		}
		/** Size the image to fit the box. Call after the box changes size. */
		layout() {
			const boxW = this.box.clientWidth;
			const boxH = this.box.clientHeight;
			if (!boxW || !boxH) return;
			const w = this.naturalWidth;
			const h = this.naturalHeight;
			const [roomW, roomH] = this.sideways ? [boxH, boxW] : [boxW, boxH];
			const fit = Math.min(roomW / w, roomH / h, 1);
			this.fitW = w * fit;
			this.fitH = h * fit;
			Object.assign(this.img.style, {
				width: `${this.fitW}px`,
				height: `${this.fitH}px`,
				left: `${(boxW - this.fitW) / 2}px`,
				top: `${(boxH - this.fitH) / 2}px`
			});
			this.set({});
		}
		/** Pan limits for a given scale. */
		limits(scale = this.scale) {
			const [w, h] = this.sideways ? [this.fitH, this.fitW] : [this.fitW, this.fitH];
			return {
				x: Math.max(0, (w * scale - this.box.clientWidth) / 2),
				y: Math.max(0, (h * scale - this.box.clientHeight) / 2)
			};
		}
		/** Change the state and redraw. Pan is kept inside the limits. */
		set({ x = this.x, y = this.y, scale = this.scale, rotation = this.rotation, flipX = this.flipX, flipY = this.flipY }, animate = false) {
			this.scale = clamp(scale, 1, this.maxScale);
			this.rotation = rotation;
			this.flipX = flipX;
			this.flipY = flipY;
			const lim = this.limits();
			this.x = clamp(x, -lim.x, lim.x);
			this.y = clamp(y, -lim.y, lim.y);
			this.img.classList.toggle("is-animated", !!animate);
			this.img.style.transform = `translate(${this.x}px, ${this.y}px) scale(${this.scale * this.flipX}, ${this.scale * this.flipY}) rotate(${this.rotation}deg)`;
			this.box.classList.toggle("is-zoomed", this.isZoomed);
			this.box.classList.toggle("can-zoom", !this.isZoomed && this.actualScale > 1.05);
			this.onChange(this);
		}
		/**
		* Zoom to `scale`, keeping the point under (px, py) in place.
		* px / py are client coordinates; without them the centre is kept.
		*/
		zoomTo(scale, px, py, animate = true) {
			const target = clamp(scale, 1, this.maxScale);
			const rect = this.box.getBoundingClientRect();
			const dx = px === void 0 ? 0 : px - (rect.left + rect.width / 2);
			const dy = py === void 0 ? 0 : py - (rect.top + rect.height / 2);
			const ratio = target / this.scale;
			this.set({
				scale: target,
				x: dx - (dx - this.x) * ratio,
				y: dy - (dy - this.y) * ratio
			}, animate);
		}
		zoomBy(factor, px, py, animate = true) {
			this.zoomTo(this.scale * factor, px, py, animate);
		}
		/** Click / double-tap: fit ↔ real size (or 2× when the image is small). */
		toggle(px, py) {
			if (this.isZoomed) this.reset();
			else this.zoomTo(this.actualScale > 1.05 ? this.actualScale : 2, px, py);
		}
		/** Show at real pixel size (1:1), or back to fit. */
		toggleActualSize() {
			if (Math.abs(this.scale - this.actualScale) < .01 || this.actualScale <= 1) this.reset();
			else this.zoomTo(this.actualScale);
		}
		panBy(dx, dy) {
			this.set({
				x: this.x + dx,
				y: this.y + dy
			});
		}
		rotate(degrees) {
			this.rotation += degrees;
			this.scale = 1;
			this.x = 0;
			this.y = 0;
			this.layout();
			this.set({}, true);
		}
		flip(axis) {
			if (axis === "y") this.set({ flipY: -this.flipY }, true);
			else this.set({ flipX: -this.flipX }, true);
		}
		/** Next zoom level, one step per call: fit → real size (when larger) → largest → fit. */
		step(px, py) {
			const next = [this.actualScale, this.maxScale].find((s) => s > 1.05 && s > this.scale + .01);
			if (next) this.zoomTo(next, px, py);
			else this.reset();
		}
		/** Has the image been zoomed, rotated or flipped? */
		get isChanged() {
			return this.isZoomed || this.rotation % 360 !== 0 || this.flipX !== 1 || this.flipY !== 1;
		}
		/** Back to fit: zoom and pan only. */
		reset(animate = true) {
			this.set({
				scale: 1,
				x: 0,
				y: 0
			}, animate);
		}
		/** Back to how the image first appeared: zoom, pan, rotation and flips. */
		restore(animate = true) {
			const turned = this.sideways;
			this.rotation = 0;
			this.flipX = 1;
			this.flipY = 1;
			this.scale = 1;
			this.x = 0;
			this.y = 0;
			if (turned) this.layout();
			this.set({}, animate);
		}
	};
	// src/lightbox/content.js
	/**
	* Building what an item shows: one function per type. Each fills
	* `item.media` (the element inside the item's area) and calls `done` when
	* the content is ready, or `fail` with a message.
	*/
	var ELEMENT_ID = /^#([A-Za-z_][\w:.-]*)$/;
	function media(type) {
		return h("div", { class: `peekbox-media peekbox-media--${type}` });
	}
	function setSize(el, item) {
		const w = Number(item.width);
		const hgt = Number(item.height);
		if (w > 0) el.style.width = `${w}px`;
		if (hgt > 0) el.style.height = `${hgt}px`;
	}
	/**
	* `allowfullscreen` only when `allow` doesn't already grant full screen: with
	* both, Chrome warns that `allow` takes precedence.
	*/
	function fullscreenAttr(allow) {
		return /(^|[\s;])fullscreen\b/.test(String(allow || "")) ? {} : { allowfullscreen: true };
	}
	/** A srcset whose every address is safe, or ''. */
	function safeSrcset(value) {
		if (typeof value !== "string" || !value.trim()) return "";
		const parts = value.split(",").map((part) => part.trim()).filter(Boolean);
		return parts.every((part) => isSafeUrl(part.split(/\s+/)[0])) ? parts.join(", ") : "";
	}
	/** An error panel in place of the content. */
	function errorPanel(message, link) {
		const box = media("error");
		box.setAttribute("role", "status");
		box.append(h("p", {
			class: "peekbox-error",
			text: message
		}));
		if (link) box.append(h("a", {
			class: "peekbox-error__link",
			href: link.href,
			target: "_blank",
			rel: "noopener noreferrer",
			text: link.text
		}));
		return box;
	}
	var builders = {
		image(item, viewer, done, fail) {
			const box = media("image");
			const img = h("img", {
				class: "peekbox-image",
				alt: item.alt || "",
				draggable: "false",
				decoding: "async"
			});
			const spinner = h("span", {
				class: "peekbox-spinner",
				role: "status",
				"aria-label": viewer.label("loading")
			});
			box.append(img, spinner);
			item.media = box;
			if (!isSafeUrl(item.src)) {
				fail(viewer.label("imageError"));
				return;
			}
			img.addEventListener("load", () => {
				if (!viewer.root) return;
				spinner.remove();
				item.zoom = new ImageZoom(box, img, { onChange: () => viewer.refreshControls() });
				done();
			}, { once: true });
			img.addEventListener("error", () => viewer.root && fail(viewer.label("imageError")), { once: true });
			const srcset = safeSrcset(item.srcset);
			if (srcset) {
				img.srcset = srcset;
				if (item.sizes) img.sizes = item.sizes;
			}
			img.src = item.src;
		},
		video(item, viewer, done, fail) {
			const box = media("video");
			const video = h("video", {
				class: "peekbox-video",
				controls: true,
				playsinline: true,
				preload: "metadata"
			});
			if (item.poster && isSafeUrl(item.poster)) video.poster = item.poster;
			setSize(video, item);
			box.append(video);
			item.media = box;
			if (!isSafeUrl(item.src)) {
				fail(viewer.label("contentError"));
				return;
			}
			video.addEventListener("error", () => fail(viewer.label("contentError")), { once: true });
			video.src = item.src;
			done();
		},
		embed(item, viewer, done, fail) {
			const video = videoService(item.src);
			const box = media("embed");
			item.media = box;
			if (!video) {
				fail(viewer.label("contentError"));
				return;
			}
			box.classList.add(`peekbox-media--${video.service}`);
			const frame = h("iframe", {
				class: "peekbox-frame",
				title: item.alt || viewer.label("video"),
				allow: viewer.options.iframe.allow,
				...fullscreenAttr(viewer.options.iframe.allow),
				referrerpolicy: viewer.options.iframe.referrerpolicy
			});
			frame.dataset.src = videoEmbedUrl(video, { autoplay: viewer.options.autoplay });
			item.service = video.service;
			box.append(frame);
			done();
		},
		iframe(item, viewer, done, fail) {
			const box = media(item.type === "pdf" ? "pdf" : "iframe");
			item.media = box;
			if (!(isSafeUrl(item.src) && (!item.fromMarkup || isFrameAllowed(item.src, viewer.options.frameHosts, { sameOrigin: item.type === "pdf" })))) {
				const parsed = parseUrl(item.src);
				const web = parsed && /^https?:$/.test(parsed.url.protocol);
				fail(viewer.label("frameBlocked"), web ? {
					href: item.src,
					text: viewer.label("openInTab")
				} : null);
				return;
			}
			const frame = h("iframe", {
				class: "peekbox-frame",
				title: item.alt || viewer.label("page"),
				allow: viewer.options.iframe.allow,
				...fullscreenAttr(viewer.options.iframe.allow),
				referrerpolicy: viewer.options.iframe.referrerpolicy
			});
			frame.dataset.src = item.src;
			setSize(box, item);
			box.append(frame);
			done();
		},
		html(item, viewer, done) {
			const box = media("html");
			box.innerHTML = item.html || "";
			setSize(box, item);
			item.media = box;
			done();
		},
		element(item, viewer, done, fail) {
			const id = ELEMENT_ID.exec(item.src || "")?.[1];
			const doc = item.trigger?.ownerDocument;
			const source = id && (doc?.getElementById(id) || document.getElementById(id)) || null;
			const box = media("element");
			item.media = box;
			if (!source || source.closest(".peekbox")) {
				fail(viewer.label("elementMissing"));
				return;
			}
			const view = source.ownerDocument?.defaultView || window;
			const hidden = source.style.display === "none" || view.getComputedStyle(source).display === "none";
			const marker = (source.ownerDocument || document).createComment("peekbox");
			source.before(marker);
			item.restore = {
				el: source,
				marker,
				style: source.getAttribute("style")
			};
			box.append(source);
			if (hidden) source.style.setProperty("display", viewer.options.inlineDisplay || "block");
			setSize(box, item);
			done();
		}
	};
	builders.pdf = builders.iframe;
	/** Build the content for `item` into `area`. */
	function buildContent(item, area, viewer) {
		if (item.state !== "idle") return;
		item.state = "loading";
		const builder = builders[item.type];
		const finish = () => {
			if (item.state !== "loading") return;
			item.state = "ready";
			if (item.media && !item.media.parentNode) area.append(item.media);
			viewer.contentReady(item);
		};
		const fail = (message, link) => {
			if (item.state === "error") return;
			item.state = "error";
			const panel = errorPanel(message, link);
			if (item.media?.parentNode) item.media.replaceWith(panel);
			else area.append(panel);
			item.media = panel;
			item.zoom = null;
			viewer.contentReady(item);
		};
		if (!builder) {
			fail(viewer.label("contentError"));
			return;
		}
		try {
			builder(item, viewer, finish, fail);
		} catch {
			fail(viewer.label("contentError"));
			return;
		}
		if (item.media && !item.media.parentNode) area.append(item.media);
	}
	/** Start what should run only while the item is on screen. */
	function activateContent(item, viewer) {
		const frame = item.media?.querySelector("iframe.peekbox-frame");
		if (frame && !frame.getAttribute("src") && frame.dataset.src) frame.src = frame.dataset.src;
		const video = item.media?.querySelector("video.peekbox-video");
		if (video && viewer.options.autoplay) video.play?.()?.catch?.(() => {});
	}
	/** Pause audio / video when the item leaves the screen. */
	function deactivateContent(item, pausePlayer) {
		if (!item.media) return;
		for (const el of item.media.querySelectorAll("video, audio")) try {
			el.pause();
		} catch {}
		if (item.service) pausePlayer(item.media.querySelector("iframe.peekbox-frame"), item.service);
		if (item.zoom?.isZoomed) item.zoom.reset(false);
	}
	/** Put moved page elements back where they were. */
	function restoreContent(item) {
		const r = item.restore;
		if (!r) return;
		if (r.style === null) r.el.removeAttribute("style");
		else r.el.setAttribute("style", r.style);
		if (r.marker.parentNode) r.marker.replaceWith(r.el);
		else r.el.remove();
		item.restore = null;
	}
	/** An icon for items without a thumbnail. */
	function typeIcon(type) {
		if (type === "video" || type === "embed") return icons.video;
		if (type === "pdf") return icons.document;
		return icons.page;
	}
	// src/lightbox/Peekbox.js
	/**
	* Peekbox: a modal viewer for images, video, YouTube / Vimeo, iframes, PDFs
	* and HTML, built on the native <dialog> element.
	*
	*   Peekbox.bind('[data-peekbox]')            // links on the page
	*   Peekbox.open([{ src: 'a.jpg' }, …], opts) // from code
	*/
	var VERSION = "1.1.1";
	var DEFAULTS = {
		/** Attribute whose value groups links into one gallery (used by bind()). */
		groupAttr: "data-peekbox",
		/** Item to show first. */
		start: 0,
		/** 'dark' | 'light' | 'auto' (follows the system setting). */
		theme: "dark",
		/** Extra class names for the viewer. */
		className: "",
		/**
		* Where the viewer is placed: an element, a shadow root, or a function
		* returning one. Default: the page's <body>.
		*/
		parent: null,
		/**
		* Give the open item its own address (#name-2), so it can be linked to and
		* the Back button closes the viewer. With bind(), true uses the gallery
		* name from the link's attribute; with open(), pass the name as a string.
		*/
		hash: false,
		/** 'auto' (from the link or the page), 'ltr' or 'rtl'. */
		dir: "auto",
		/** How items change: 'slide' | 'fade' | 'none'. */
		transition: "slide",
		/** Go from the last item to the first and back. */
		loop: true,
		/** Items on each side of the current one to load ahead. */
		preload: 1,
		/** Previous / next buttons at the sides. */
		arrows: true,
		/** Buttons in the top bar, by name, in three groups. */
		toolbar: {
			start: ["counter"],
			center: [],
			end: [
				"zoomIn",
				"zoomOut",
				"fullscreen",
				"slideshow",
				"thumbnails",
				"close"
			]
		},
		/** Your own toolbar buttons: { name: { label, icon, onClick(viewer, event), className } }. */
		buttons: {},
		/** Thumbnail bar, or false. style: 'strip' | 'compact'. */
		thumbnails: {
			style: "strip",
			open: true,
			minItems: 2
		},
		/** Slideshow: time per item (ms) and whether it starts on open. */
		slideshow: {
			interval: 4e3,
			autostart: false
		},
		/** Show captions: true, false, or function(item, viewer) returning HTML. */
		captions: true,
		/** Click on an image: 'zoom' | 'close' | 'next' | false | function(viewer, item, event). */
		imageClick: "zoom",
		/** Click outside the content: 'close' | false | function(viewer, event). */
		backdropClick: "close",
		/** Mouse wheel: 'zoom' (images) | 'navigate' | false. */
		wheel: "zoom",
		/** Swipe sideways to move between items. */
		swipe: true,
		/** Swipe up or down to close. */
		swipeToClose: true,
		/** Arrow keys, Home / End and +/- zoom. */
		keyboard: true,
		/** Stop the page scrolling while open. */
		lockScroll: true,
		/** Put focus back on the link that opened the viewer. */
		returnFocus: true,
		/**
		* Clean HTML before showing it: 'markup' (default) cleans captions and HTML
		* items that come from data-* attributes, true cleans all of them, false
		* trusts everything, or function(html, { item, field }).
		*/
		sanitize: "markup",
		/** Iframes from page markup may load only these "host" or "host/path" entries ('*' for any). */
		frameHosts: DEFAULT_FRAME_HOSTS,
		/** Attributes for iframes. */
		iframe: {
			allow: "autoplay; fullscreen; picture-in-picture; encrypted-media",
			referrerpolicy: "strict-origin-when-cross-origin"
		},
		/** Type for links whose type can't be told from the address. */
		defaultType: "image",
		/** CSS display for a hidden page element shown in the viewer. */
		inlineDisplay: "block",
		/** Start videos when they are shown. */
		autoplay: true,
		/** Text, for translation. {current}, {total} and {n} are filled in. */
		labels: {
			dialog: "Gallery",
			hint: "Use the arrow keys to move between items. Press Escape to close.",
			position: "Item {current} of {total}",
			counter: "{current} / {total}",
			close: "Close",
			prev: "Previous",
			next: "Next",
			zoomIn: "Zoom in",
			zoomOut: "Zoom out",
			zoom: "Zoom",
			reset: "Reset",
			actualSize: "Actual size",
			rotateLeft: "Rotate left",
			rotateRight: "Rotate right",
			flipH: "Flip horizontally",
			flipV: "Flip vertically",
			fullscreen: "Full screen",
			exitFullscreen: "Exit full screen",
			download: "Download",
			play: "Play slideshow",
			pause: "Pause slideshow",
			thumbnails: "Thumbnails",
			goTo: "Show item {n}",
			loading: "Loading",
			video: "Video",
			page: "Embedded page",
			imageError: "This image could not be loaded.",
			contentError: "This item could not be shown.",
			elementMissing: "The content for this item was not found on the page.",
			frameBlocked: "This page cannot be shown here.",
			openInTab: "Open in a new tab"
		},
		/** Event listeners: { open, change, load, close, destroy }. */
		on: {}
	};
	var BUILT_IN = [
		"counter",
		"zoomIn",
		"zoomOut",
		"zoom",
		"reset",
		"actualSize",
		"rotateLeft",
		"rotateRight",
		"flipH",
		"flipV",
		"fullscreen",
		"download",
		"slideshow",
		"thumbnails",
		"close"
	];
	var ZOOM_BUTTONS = /* @__PURE__ */ new Set([
		"zoomIn",
		"zoomOut",
		"zoom",
		"reset",
		"actualSize",
		"rotateLeft",
		"rotateRight",
		"flipH",
		"flipV"
	]);
	var TYPING$1 = "input, textarea, select, [contenteditable]:not([contenteditable=\"false\"]), video, audio";
	var NO_DRAG = "input, textarea, select, button, [contenteditable]:not([contenteditable=\"false\"]), video, audio, iframe, .peekbox-caption, [data-peekbox-no-drag]";
	var HASH = /^#(.+)-(\d+)$/;
	/** "#name-3" → { name, index: 2 }, or null. */
	function parseHash(hash) {
		const match = HASH.exec(hash || "");
		if (!match) return null;
		try {
			return {
				name: decodeURIComponent(match[1]),
				index: Number(match[2]) - 1
			};
		} catch {
			return null;
		}
	}
	var hashFor = (name, index) => `#${encodeURIComponent(name)}-${index + 1}`;
	var open$1 = /* @__PURE__ */ new Set();
	var uid = 0;
	/** Disabled, but still focusable, so keyboard focus never drops out of the dialog. */
	function setDisabled(button, disabled) {
		if (disabled) button.setAttribute("aria-disabled", "true");
		else button.removeAttribute("aria-disabled");
	}
	var Peekbox = class Peekbox extends Emitter {
		static defaults = DEFAULTS;
		static version = VERSION;
		/**
		* @param {Array<Element|object|string>} list  links, item objects or URLs
		* @param {object} options
		*/
		constructor(list = [], options = {}) {
			super();
			this.options = merge({}, Peekbox.defaults, options);
			this.id = `peekbox-${++uid}`;
			this.state = "idle";
			this.index = 0;
			this.items = normalizeItems(Array.isArray(list) ? list : [list], this.options);
			this.listen(this.options.on);
			if (!hasDOM || !this.items.length) {
				this.state = "closed";
				return;
			}
			this.trigger = this.options.trigger || this.items[clamp(this.options.start | 0, 0, this.items.length - 1)]?.trigger || null;
			this.returnTo = this.trigger || (document.activeElement !== document.body ? document.activeElement : null);
			try {
				this.#build();
				this.#show();
			} catch (error) {
				this.destroy();
				throw error;
			}
		}
		/** Open a viewer. Returns the instance. */
		static open(list, options = {}) {
			return new Peekbox(list, options);
		}
		/** The viewer on top, if one is open. */
		static current() {
			for (const viewer of [...open$1]) if (!viewer.root?.isConnected) viewer.destroy();
			return [...open$1].pop() || null;
		}
		/** Close every open viewer. */
		static closeAll() {
			for (const viewer of [...open$1]) if (viewer.root?.isConnected) viewer.close();
			else viewer.destroy();
		}
		get current() {
			return this.items[this.index] || null;
		}
		get isOpen() {
			return this.state === "open" || this.state === "opening";
		}
		get isRtl() {
			return this.dir === "rtl";
		}
		/** A label from options.labels, with placeholders filled in. */
		label(key, values) {
			return format(this.options.labels[key] ?? DEFAULTS.labels[key] ?? key, values);
		}
		#build() {
			const o = this.options;
			const dir = o.dir === "rtl" || o.dir === "ltr" ? o.dir : directionOf(this.trigger);
			this.dir = dir;
			const hintId = `${this.id}-hint`;
			this.root = h("dialog", {
				class: [
					"peekbox",
					`peekbox--${o.theme}`,
					`peekbox--${o.transition}`,
					o.className
				].filter(Boolean).join(" "),
				id: this.id,
				dir,
				"aria-label": this.label("dialog"),
				"aria-describedby": hintId,
				autofocus: true,
				tabindex: "-1"
			});
			this.root.classList.add("is-entering");
			this.shell = h("div", { class: "peekbox-shell" });
			this.root.append(this.shell);
			this.bar = h("div", { class: "peekbox-bar" });
			this.stage = h("div", { class: "peekbox-stage" });
			this.live = h("div", {
				class: "peekbox-sr",
				"aria-live": "polite",
				"aria-atomic": "true"
			});
			this.shell.append(h("p", {
				class: "peekbox-sr",
				id: hintId,
				text: this.label("hint")
			}), this.bar, this.stage, this.live);
			for (const item of this.items) {
				const area = h("div", { class: "peekbox-item__area" });
				const el = h("div", {
					class: `peekbox-item peekbox-item--${item.type} is-far`,
					role: "group",
					"aria-label": this.label("position", {
						current: item.index + 1,
						total: this.items.length
					}),
					"data-index": item.index
				}, area);
				const caption = this.#captionFor(item);
				if (caption) el.append(h("div", {
					class: "peekbox-caption",
					html: caption
				}));
				item.el = el;
				item.area = area;
				this.stage.append(el);
			}
			if (o.arrows && this.items.length > 1) {
				this.prevButton = this.#button("prev", "peekbox-arrow peekbox-arrow--prev", () => this.prev());
				this.nextButton = this.#button("next", "peekbox-arrow peekbox-arrow--next", () => this.next());
				this.shell.append(this.prevButton, this.nextButton);
			}
			this.#buildToolbar();
			this.#buildThumbnails();
			this.progress = h("div", {
				class: "peekbox-progress",
				"aria-hidden": "true"
			});
			this.shell.append(this.progress);
		}
		#captionFor(item) {
			const o = this.options;
			if (!o.captions) return "";
			if (typeof o.captions === "function") {
				const html = o.captions(item, this);
				return typeof html === "string" ? cleanHtml(o.sanitize, html, {
					item,
					field: "caption",
					fromMarkup: !!item.fromMarkup
				}) : "";
			}
			return typeof item.caption === "string" ? item.caption : "";
		}
		#button(name, className, onClick, icon = icons[name], label = this.label(name)) {
			const button = h("button", {
				type: "button",
				class: className,
				"aria-label": label,
				title: label,
				html: icon || ""
			});
			button.dataset.peekboxButton = name;
			button.addEventListener("click", (event) => {
				if (button.getAttribute("aria-disabled") !== "true") onClick(event);
			});
			return button;
		}
		#buildToolbar() {
			const groups = this.options.toolbar || {};
			this.controls = /* @__PURE__ */ new Map();
			for (const group of [
				"start",
				"center",
				"end"
			]) {
				const wrap = h("div", { class: `peekbox-bar__${group}` });
				for (const name of groups[group] || []) {
					const control = this.#control(name);
					if (control) {
						wrap.append(control);
						this.controls.set(name, control);
					}
				}
				this.bar.append(wrap);
			}
		}
		#control(name) {
			const custom = this.options.buttons?.[name];
			if (custom && typeof custom === "object") {
				const label = custom.label || name;
				return this.#button(name, `peekbox-button ${custom.className || ""}`.trim(), (event) => custom.onClick?.(this, event), custom.icon || "", label);
			}
			if (!BUILT_IN.includes(name)) return null;
			const cls = `peekbox-button peekbox-button--${name}`;
			switch (name) {
				case "counter": return h("span", {
					class: "peekbox-counter",
					"aria-hidden": "true"
				});
				case "download": {
					const link = h("a", {
						class: cls,
						"aria-label": this.label("download"),
						title: this.label("download"),
						html: icons.download,
						download: ""
					});
					link.dataset.peekboxButton = name;
					return link;
				}
				case "zoomIn": return this.#button(name, cls, () => this.zoomIn());
				case "zoomOut": return this.#button(name, cls, () => this.zoomOut());
				case "zoom": return this.#button(name, cls, () => this.current?.zoom?.step());
				case "reset": return this.#button(name, cls, () => this.current?.zoom?.restore());
				case "actualSize": return this.#button(name, cls, () => this.current?.zoom?.toggleActualSize());
				case "rotateLeft": return this.#button(name, cls, () => this.current?.zoom?.rotate(this.isRtl ? 90 : -90));
				case "rotateRight": return this.#button(name, cls, () => this.current?.zoom?.rotate(this.isRtl ? -90 : 90));
				case "flipH": return this.#button(name, cls, () => this.current?.zoom?.flip("x"));
				case "flipV": return this.#button(name, cls, () => this.current?.zoom?.flip("y"));
				case "fullscreen":
					if (!document.fullscreenEnabled) return null;
					return this.#button(name, cls, () => this.toggleFullscreen());
				case "slideshow": return this.#button(name, cls, () => this.toggleSlideshow(), icons.play, this.label("play"));
				case "thumbnails": return this.#button(name, cls, () => this.toggleThumbnails());
				case "close": return this.#button(name, cls, () => this.close());
				default: return null;
			}
		}
		#buildThumbnails() {
			const t = this.options.thumbnails;
			if (!t || this.items.length < (t.minItems ?? 2)) {
				this.thumbs = null;
				return;
			}
			this.thumbs = h("nav", {
				class: `peekbox-thumbs peekbox-thumbs--${t.style === "compact" ? "compact" : "strip"}`,
				"aria-label": this.label("thumbnails")
			});
			this.thumbsTrack = h("div", { class: "peekbox-thumbs__track" });
			this.thumbs.append(this.thumbsTrack);
			for (const item of this.items) {
				const button = h("button", {
					type: "button",
					class: "peekbox-thumb",
					"aria-label": this.label("goTo", { n: item.index + 1 })
				});
				const src = item.thumb || (item.type === "image" && isSafeUrl(item.src) ? item.src : "");
				if (src) button.append(h("img", {
					src,
					alt: "",
					loading: "lazy",
					decoding: "async",
					draggable: "false"
				}));
				else button.insertAdjacentHTML("beforeend", typeIcon(item.type));
				button.addEventListener("click", () => this.goTo(item.index));
				item.thumbButton = button;
				this.thumbsTrack.append(button);
			}
			this.shell.append(this.thumbs);
			this.root.classList.toggle("has-thumbs", t.open !== false);
		}
		#show() {
			const o = this.options;
			this.state = "opening";
			open$1.add(this);
			this.#mountPoint().append(this.root);
			this.index = clamp(o.start | 0, 0, this.items.length - 1);
			this.#startHistory();
			this.#attach();
			if (o.lockScroll) {
				lockScroll();
				this.locked = true;
			}
			if (typeof this.root.showModal === "function") this.root.showModal();
			else this.root.setAttribute("open", "");
			try {
				this.root.focus({ preventScroll: true });
			} catch {}
			this.openedAt = performance.now();
			this.emit("open");
			this.goTo(this.index, { animate: false });
			requestAnimationFrame(() => {
				requestAnimationFrame(() => {
					if (this.state !== "opening") return;
					this.root.classList.remove("is-entering");
					this.state = "open";
				});
			});
			if (o.slideshow?.autostart && this.items.length > 1 && !reducedMotion()) this.startSlideshow();
		}
		/** The element (or shadow root) the viewer goes in. */
		#mountPoint() {
			let target = this.options.parent;
			if (typeof target === "function") target = target(this);
			if (target && typeof target.append === "function" && target.isConnected !== false) return target;
			return document.body;
		}
		#startHistory() {
			const name = typeof this.options.hash === "string" ? this.options.hash : "";
			if (!name || typeof history === "undefined") return;
			this.hashName = name;
			const hash = hashFor(name, this.index);
			if (location.hash === hash) this.history = "replace";
			else {
				this.history = "push";
				history.pushState({
					...history.state || {},
					peekbox: this.id
				}, "", hash);
			}
		}
		#updateHistory() {
			if (!this.history) return;
			history.replaceState(history.state, "", hashFor(this.hashName, this.index));
		}
		#endHistory() {
			const mode = this.history;
			if (!mode) return;
			this.history = null;
			if (mode === "push" && history.state?.peekbox === this.id) history.back();
			else if (parseHash(location.hash)?.name === this.hashName) history.replaceState(history.state, "", location.pathname + location.search);
		}
		/** Close with the closing animation. */
		close() {
			if (this.state === "closing" || this.state === "closed") return;
			this.state = "closing";
			this.stopSlideshow();
			this.#endHistory();
			this.emit("close");
			for (const item of this.items) deactivateContent(item, pauseEmbeddedPlayer);
			if (this.#isFullscreen()) document.exitFullscreen?.().catch(() => {});
			this.root.classList.add("is-leaving");
			const speed = reducedMotion() ? 0 : 400;
			if (!speed) this.destroy();
			else afterTransition(this.root, speed, () => this.destroy());
		}
		/** Remove at once, without an animation. */
		destroy() {
			if (this.state === "closed" && !this.root) return;
			const wasOpen = !!this.root;
			this.state = "closed";
			this.stopSlideshow();
			this.#endHistory();
			this.#detach();
			for (const item of this.items) {
				restoreContent(item);
				item.zoom = null;
			}
			if (this.#isFullscreen()) document.exitFullscreen?.().catch(() => {});
			if (this.root) {
				try {
					if (this.root.open && typeof this.root.close === "function") this.root.close();
				} catch {}
				this.root.remove();
			}
			if (this.locked) {
				unlockScroll();
				this.locked = false;
			}
			open$1.delete(this);
			if (wasOpen && this.options.returnFocus && this.returnTo?.isConnected) try {
				this.returnTo.focus({ preventScroll: true });
			} catch {}
			this.root = null;
			this.shell = null;
			if (wasOpen) this.emit("destroy");
			this.clear();
		}
		next() {
			this.goTo(this.index + 1, { direction: 1 });
		}
		prev() {
			this.goTo(this.index - 1, { direction: -1 });
		}
		/** Show item `index`. */
		goTo(index, { animate = true, direction } = {}) {
			if (!this.root || this.state === "closing") return;
			const count = this.items.length;
			let target = Number(index) || 0;
			if (this.options.loop && count > 1) target = (target % count + count) % count;
			else target = clamp(target, 0, count - 1);
			const previous = this.shown ? this.current : null;
			if (previous && previous.index === target) {
				this.#settleDrag();
				return;
			}
			const dir = direction || (previous ? Math.sign(target - previous.index) : 1);
			if (previous?.el.contains(this.#activeElement())) this.#focusRoot();
			this.index = target;
			this.shown = true;
			this.#position(animate && this.options.transition !== "none" && !reducedMotion(), dir);
			for (let d = -this.options.preload; d <= this.options.preload; d++) {
				const item = this.#itemAt(target + d);
				if (item) buildContent(item, item.area, this);
			}
			if (previous) deactivateContent(previous, pauseEmbeddedPlayer);
			const item = this.current;
			if (item.state === "ready") activateContent(item, this);
			this.live.textContent = this.label("position", {
				current: target + 1,
				total: count
			});
			if (previous) this.#updateHistory();
			this.refreshControls();
			this.#restartSlideshowTimer();
			this.emit("change", item, previous);
		}
		#itemAt(index) {
			const count = this.items.length;
			if (this.options.loop && count > 1) return this.items[(index % count + count) % count];
			return this.items[index] || null;
		}
		/** The focused element, also when the viewer sits in a shadow root. */
		#activeElement() {
			return this.root?.getRootNode?.().activeElement ?? document.activeElement;
		}
		/** Is the viewer full screen? (In a shadow root, document.fullscreenElement is the host.) */
		#isFullscreen() {
			return !!this.shell && this.shell.getRootNode?.().fullscreenElement === this.shell;
		}
		#focusRoot() {
			try {
				this.root?.focus({ preventScroll: true });
			} catch {}
		}
		/**
		* With two items in a loop, the other item can be on either side. Put it
		* (without animating) on `side`: +1 after, -1 before.
		*/
		#placeOther(side) {
			const other = this.items.find((item) => item.index !== this.index);
			if (!other || other.offset === side) return;
			other.el.classList.add("is-instant");
			other.el.style.setProperty("--peekbox-offset", String(side));
			other.offset = side;
			other.el.offsetWidth;
		}
		/** Place every item relative to the current one: -1 left, 0 centre, 1 right. */
		#position(animate, direction) {
			const count = this.items.length;
			const current = this.index;
			const pair = this.options.loop && count === 2;
			if (pair && animate) {
				const incoming = this.items[current];
				if (incoming.offset !== direction) {
					incoming.el.classList.add("is-instant");
					incoming.el.style.setProperty("--peekbox-offset", String(direction));
					incoming.offset = direction;
					incoming.el.offsetWidth;
				}
			}
			for (const item of this.items) {
				let offset = item.index - current;
				if (this.options.loop && count > 1) {
					if (pair && offset !== 0) offset = direction >= 0 ? -1 : 1;
					else if (offset > count / 2) offset -= count;
					else if (offset < -count / 2) offset += count;
				}
				const before = item.offset;
				item.offset = offset;
				const far = Math.abs(offset) > 1;
				const jump = before === void 0 || Math.abs(before - offset) > 1 || far;
				item.el.classList.toggle("is-instant", !animate || jump);
				item.el.classList.toggle("is-far", far);
				item.el.classList.toggle("is-current", offset === 0);
				item.el.style.setProperty("--peekbox-offset", String(offset));
				const hidden = offset !== 0;
				item.el.setAttribute("aria-hidden", hidden ? "true" : "false");
				setInert(item.el, hidden);
			}
			this.stage.style.setProperty("--peekbox-drag", "0px");
		}
		/** Called by the content builders when an item is ready (or failed). */
		contentReady(item) {
			if (!this.root) return;
			item.el.classList.toggle("is-error", item.state === "error");
			item.el.classList.add("is-loaded");
			if (item === this.current) {
				activateContent(item, this);
				this.refreshControls();
			}
			this.emit("load", item);
		}
		/** Update buttons, counter and thumbnails for the current item. */
		refreshControls() {
			if (!this.root) return;
			const item = this.current;
			const count = this.items.length;
			const zoom = item?.zoom;
			const single = count < 2;
			const counter = this.controls.get("counter");
			if (counter) {
				counter.textContent = this.label("counter", {
					current: this.index + 1,
					total: count
				});
				counter.hidden = single;
			}
			for (const name of ZOOM_BUTTONS) {
				const button = this.controls.get(name);
				if (!button) continue;
				button.hidden = !zoom;
				if (!zoom) continue;
				if (name === "zoomIn") setDisabled(button, !zoom.canZoomIn);
				if (name === "zoomOut") setDisabled(button, !zoom.isZoomed);
				if (name === "reset") setDisabled(button, !zoom.isChanged);
				if (name === "zoom") {
					const out = !zoom.canZoomIn;
					if (button.dataset.state !== String(out)) {
						button.dataset.state = String(out);
						button.innerHTML = out ? icons.zoomOut : icons.zoom;
					}
				}
			}
			const download = this.controls.get("download");
			if (download) {
				const href = item?.download || (item?.type === "image" ? item.src : "");
				if (href && isSafeDownloadUrl(href)) {
					download.href = href;
					download.setAttribute("download", item.downloadName || "");
					download.hidden = false;
				} else {
					download.removeAttribute("href");
					download.hidden = true;
				}
			}
			const slideshow = this.controls.get("slideshow");
			if (slideshow) slideshow.hidden = single;
			const thumbsButton = this.controls.get("thumbnails");
			if (thumbsButton) {
				thumbsButton.hidden = !this.thumbs;
				thumbsButton.setAttribute("aria-pressed", String(!!this.thumbs && this.root.classList.contains("has-thumbs")));
			}
			if (this.prevButton) {
				const loop = this.options.loop;
				setDisabled(this.prevButton, !loop && this.index === 0);
				setDisabled(this.nextButton, !loop && this.index === count - 1);
			}
			if (this.thumbs) {
				for (const it of this.items) {
					const on = it.index === this.index;
					it.thumbButton.classList.toggle("is-current", on);
					if (on) it.thumbButton.setAttribute("aria-current", "true");
					else it.thumbButton.removeAttribute("aria-current");
				}
				this.#centerThumb();
			}
			this.root.classList.toggle("is-zoomed", !!zoom?.isZoomed);
		}
		#centerThumb() {
			const button = this.current?.thumbButton;
			const track = this.thumbsTrack;
			if (!button || !track || !track.clientWidth) return;
			const b = button.getBoundingClientRect();
			const t = track.getBoundingClientRect();
			const delta = b.left + b.width / 2 - (t.left + t.width / 2);
			if (Math.abs(delta) > 1) track.scrollBy({
				left: delta,
				behavior: reducedMotion() ? "auto" : "smooth"
			});
		}
		zoomIn() {
			this.current?.zoom?.zoomBy(1.5);
		}
		zoomOut() {
			const zoom = this.current?.zoom;
			if (zoom) zoom.zoomTo(zoom.scale / 1.5 < 1.05 ? 1 : zoom.scale / 1.5);
		}
		toggleThumbnails(force) {
			if (!this.thumbs) return;
			const on = force ?? !this.root.classList.contains("has-thumbs");
			this.root.classList.toggle("has-thumbs", on);
			this.refreshControls();
			this.#relayout();
		}
		toggleFullscreen() {
			if (!document.fullscreenEnabled) return;
			if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
			else this.shell?.requestFullscreen?.().catch(() => {});
		}
		get isPlaying() {
			return !!this.playing;
		}
		startSlideshow() {
			if (!this.root || this.items.length < 2) return;
			this.playing = true;
			this.root.classList.add("is-playing");
			this.live.setAttribute("aria-live", "off");
			this.#setPlayButton();
			this.#restartSlideshowTimer();
		}
		stopSlideshow() {
			this.playing = false;
			clearTimeout(this.timer);
			this.root?.classList.remove("is-playing");
			this.live?.setAttribute("aria-live", "polite");
			this.#setPlayButton();
		}
		/** Without a play/pause button, any key or touch stops the slideshow (so it can always be paused). */
		#userActed() {
			if (this.playing && !this.controls?.get("slideshow")) this.stopSlideshow();
		}
		toggleSlideshow() {
			if (this.playing) this.stopSlideshow();
			else this.startSlideshow();
		}
		#setPlayButton() {
			const button = this.controls?.get("slideshow");
			if (!button) return;
			const key = this.playing ? "pause" : "play";
			button.innerHTML = icons[key];
			button.setAttribute("aria-label", this.label(key));
			button.title = this.label(key);
			button.setAttribute("aria-pressed", String(!!this.playing));
		}
		#restartSlideshowTimer() {
			clearTimeout(this.timer);
			if (!this.playing || !this.root) return;
			const interval = Math.max(500, Number(this.options.slideshow?.interval) || 4e3);
			this.root.style.setProperty("--peekbox-interval", `${interval}ms`);
			this.progress.classList.remove("is-running");
			this.progress.offsetWidth;
			this.progress.classList.add("is-running");
			this.timer = setTimeout(() => {
				if (!this.options.loop && this.index >= this.items.length - 1) this.stopSlideshow();
				else this.next();
			}, interval);
		}
		#attach() {
			const on = (target, type, fn, opts) => {
				target.addEventListener(type, fn, opts);
				this.cleanups.push(() => target.removeEventListener(type, fn, opts));
			};
			this.cleanups = [];
			on(this.root, "cancel", (event) => {
				event.preventDefault();
				this.close();
			});
			on(this.root.ownerDocument, "keydown", (event) => {
				if (Peekbox.current() !== this) return;
				this.#userActed();
				this.#onKey(event);
			});
			on(this.root, "pointerdown", () => this.#userActed());
			on(this.root, "close", () => {
				if (this.state !== "closing" && this.state !== "closed") this.destroy();
			});
			if (this.history) on(window, "popstate", () => {
				if (history.state?.peekbox === this.id || this.state === "closing" || this.state === "closed") return;
				this.history = null;
				this.close();
			});
			on(this.stage, "click", (event) => this.#onClick(event));
			on(this.stage, "pointerdown", (event) => this.#onPointerDown(event));
			on(this.stage, "wheel", (event) => this.#onWheel(event), { passive: false });
			on(document, "fullscreenchange", () => {
				const button = this.controls?.get("fullscreen");
				if (!button) return;
				const full = this.#isFullscreen();
				button.innerHTML = full ? icons.exitFullscreen : icons.fullscreen;
				button.setAttribute("aria-label", this.label(full ? "exitFullscreen" : "fullscreen"));
				button.title = this.label(full ? "exitFullscreen" : "fullscreen");
			});
			if (typeof ResizeObserver !== "undefined") {
				const observer = new ResizeObserver(() => this.#relayout());
				observer.observe(this.stage);
				this.cleanups.push(() => observer.disconnect());
			} else on(window, "resize", () => this.#relayout());
		}
		#detach() {
			for (const cleanup of this.cleanups || []) cleanup();
			this.cleanups = [];
			this.#endGesture();
		}
		#relayout() {
			for (const item of this.items) item.zoom?.layout();
			this.#centerThumb();
		}
		#onKey(event) {
			if (!this.options.keyboard || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
			if ((event.composedPath?.()[0] || event.target).closest?.(TYPING$1)) return;
			const back = this.isRtl ? "ArrowRight" : "ArrowLeft";
			const zoom = this.current?.zoom;
			let handled = true;
			switch (event.key) {
				case "ArrowLeft":
				case "ArrowRight":
					if (zoom?.isZoomed) zoom.panBy(event.key === "ArrowLeft" ? 80 : -80, 0);
					else if (event.key === back) this.prev();
					else this.next();
					break;
				case "ArrowUp":
					if (zoom?.isZoomed) zoom.panBy(0, 80);
					else handled = false;
					break;
				case "ArrowDown":
					if (zoom?.isZoomed) zoom.panBy(0, -80);
					else handled = false;
					break;
				case "Home":
					this.goTo(0);
					break;
				case "End":
					this.goTo(this.items.length - 1);
					break;
				case "+":
				case "=":
					if (zoom) this.zoomIn();
					else handled = false;
					break;
				case "-":
					if (zoom) this.zoomOut();
					else handled = false;
					break;
				case "0":
					if (zoom) zoom.reset();
					else handled = false;
					break;
				default: handled = false;
			}
			if (handled) event.preventDefault();
		}
		#onClick(event) {
			if (this.state === "opening" || performance.now() - (this.openedAt || 0) < 350) return;
			if (this.suppressClick) {
				this.suppressClick = false;
				event.preventDefault();
				event.stopPropagation();
				return;
			}
			const item = this.current;
			if (!item) return;
			const target = event.target;
			if (target.classList?.contains("peekbox-image")) {
				this.#run(this.options.imageClick, event, item);
				return;
			}
			if (target === this.stage || target.classList?.contains("peekbox-item") || target.classList?.contains("peekbox-item__area") || target.classList?.contains("peekbox-media--image")) this.#run(this.options.backdropClick, event, item);
		}
		#run(action, event, item) {
			if (typeof action === "function") {
				action(this, item, event);
				return;
			}
			if (action === "close") this.close();
			else if (action === "next") this.next();
			else if (action === "prev") this.prev();
			else if (action === "zoom" && item.zoom) item.zoom.toggle(event.clientX, event.clientY);
		}
		#onWheel(event) {
			const mode = this.options.wheel;
			if (!mode) return;
			const item = this.current;
			if (event.target.closest?.(".peekbox-media--html, .peekbox-media--element, .peekbox-caption")) return;
			if ((mode === "zoom" || event.ctrlKey) && item?.zoom) {
				event.preventDefault();
				const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
				item.zoom.zoomBy(Math.exp(-clamp(delta, -100, 100) * .004), event.clientX, event.clientY, false);
				return;
			}
			if (mode === "navigate") {
				event.preventDefault();
				const now = Date.now();
				if (now - (this.lastWheel || 0) < 450) return;
				const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
				if (Math.abs(delta) < 4) return;
				this.lastWheel = now;
				if (delta > 0) this.next();
				else this.prev();
			}
		}
		#onPointerDown(event) {
			if (event.button !== 0 && event.pointerType === "mouse") return;
			if (event.target.closest?.(NO_DRAG)) return;
			if (event.pointerType === "mouse" && event.target.closest?.(".peekbox-media--html, .peekbox-media--element")) return;
			const g = this.gesture || (this.gesture = {
				pointers: /* @__PURE__ */ new Map(),
				mode: null
			});
			g.pointers.set(event.pointerId, {
				x: event.clientX,
				y: event.clientY
			});
			if (g.pointers.size === 1) {
				g.startX = event.clientX;
				g.startY = event.clientY;
				g.lastX = event.clientX;
				g.lastY = event.clientY;
				g.time = performance.now();
				g.mode = null;
				g.moved = false;
				const move = (e) => this.#onPointerMove(e);
				const up = (e) => this.#onPointerUp(e);
				const cancel = (e) => this.#onPointerCancel(e);
				window.addEventListener("pointermove", move);
				window.addEventListener("pointerup", up);
				window.addEventListener("pointercancel", cancel);
				g.remove = () => {
					window.removeEventListener("pointermove", move);
					window.removeEventListener("pointerup", up);
					window.removeEventListener("pointercancel", cancel);
				};
			} else if (g.pointers.size === 2 && this.current?.zoom) {
				const [a, b] = [...g.pointers.values()];
				g.mode = "pinch";
				g.moved = true;
				this.root.style.removeProperty("--peekbox-pull");
				this.root.style.removeProperty("--peekbox-fade");
				g.startDistance = Math.hypot(a.x - b.x, a.y - b.y) || 1;
				g.startScale = this.current.zoom.scale;
				this.stage.style.setProperty("--peekbox-drag", "0px");
			}
			if (event.pointerType === "mouse") event.preventDefault();
		}
		#onPointerMove(event) {
			const g = this.gesture;
			if (!g || !g.pointers.has(event.pointerId)) return;
			g.pointers.set(event.pointerId, {
				x: event.clientX,
				y: event.clientY
			});
			const zoom = this.current?.zoom;
			if (g.mode === "pinch" && zoom && g.pointers.size >= 2) {
				const [a, b] = [...g.pointers.values()];
				const distance = Math.hypot(a.x - b.x, a.y - b.y);
				zoom.zoomTo(g.startScale * (distance / g.startDistance), (a.x + b.x) / 2, (a.y + b.y) / 2, false);
				return;
			}
			const dx = event.clientX - g.startX;
			const dy = event.clientY - g.startY;
			if (!g.mode) {
				if (Math.hypot(dx, dy) < 8) return;
				g.moved = true;
				if (zoom?.isZoomed) g.mode = "pan";
				else if (Math.abs(dx) > Math.abs(dy)) g.mode = this.options.swipe && this.items.length > 1 ? "swipe" : "none";
				else g.mode = this.options.swipeToClose ? "pull" : "none";
				this.root.classList.add("is-dragging");
				try {
					this.stage.setPointerCapture?.(event.pointerId);
				} catch {}
			}
			if (g.mode === "pan" && zoom) zoom.panBy(event.clientX - g.lastX, event.clientY - g.lastY);
			else if (g.mode === "swipe") {
				if (this.options.loop && this.items.length === 2) {
					const forward = this.isRtl ? dx > 0 : dx < 0;
					this.#placeOther((forward ? 1 : -1) * 1);
				}
				let offset = dx;
				const atStart = this.index === 0 && (this.isRtl ? dx < 0 : dx > 0);
				const atEnd = this.index === this.items.length - 1 && (this.isRtl ? dx > 0 : dx < 0);
				if (!this.options.loop && (atStart || atEnd)) offset = dx / 3;
				this.stage.style.setProperty("--peekbox-drag", `${offset}px`);
			} else if (g.mode === "pull") {
				this.root.style.setProperty("--peekbox-pull", `${dy}px`);
				this.root.style.setProperty("--peekbox-fade", String(clamp(1 - Math.abs(dy) / 500, .3, 1)));
			}
			g.lastX = event.clientX;
			g.lastY = event.clientY;
		}
		#onPointerUp(event) {
			const g = this.gesture;
			if (!g) return;
			g.pointers.delete(event.pointerId);
			if (g.pointers.size > 0) {
				if (g.mode === "pinch") {
					const [p] = [...g.pointers.values()];
					g.mode = "pan";
					g.lastX = p.x;
					g.lastY = p.y;
				}
				return;
			}
			const dx = event.clientX - g.startX;
			const dy = event.clientY - g.startY;
			const elapsed = Math.max(1, performance.now() - g.time);
			if (g.moved) this.suppressClick = true;
			setTimeout(() => this.suppressClick = false, 0);
			const mode = g.mode;
			this.#endGesture();
			if (mode === "swipe") {
				const fast = Math.abs(dx) / elapsed > .45;
				if (Math.abs(dx) > 60 || fast && Math.abs(dx) > 20) {
					if (this.isRtl ? dx > 0 : dx < 0) this.next();
					else this.prev();
				}
				this.#settleDrag();
			} else if (mode === "pull") {
				const fast = Math.abs(dy) / elapsed > .5;
				if (Math.abs(dy) > 110 || fast && Math.abs(dy) > 40) {
					this.root.classList.add(dy > 0 ? "is-pulled-down" : "is-pulled-up");
					this.close();
				} else {
					this.root.style.removeProperty("--peekbox-pull");
					this.root.style.removeProperty("--peekbox-fade");
				}
			}
		}
		/** The browser took the pointer over (scrolling, a system gesture): undo, commit nothing. */
		#onPointerCancel(event) {
			const g = this.gesture;
			if (!g) return;
			g.pointers.delete(event.pointerId);
			if (g.pointers.size > 0) return;
			this.#endGesture();
			this.#settleDrag();
			this.root?.style.removeProperty("--peekbox-pull");
			this.root?.style.removeProperty("--peekbox-fade");
		}
		#settleDrag() {
			this.stage?.style.setProperty("--peekbox-drag", "0px");
		}
		#endGesture() {
			this.gesture?.remove?.();
			this.gesture = null;
			this.root?.classList.remove("is-dragging");
		}
	};
	// src/lightbox/bind.js
	/**
	* Opening the viewer from links on the page, with one delegated click
	* listener per root (document, or a container you pass).
	*
	*   const unbind = Peekbox.bind('[data-peekbox]', options);
	*   Peekbox.bind(container, 'a.zoom', options);
	*/
	var roots = /* @__PURE__ */ new Map();
	var watchingHash = false;
	/** The links in `group` for a binding, in page order. */
	function groupList(doc, binding, group) {
		const attr = binding.options.groupAttr || "data-peekbox";
		return [...doc.querySelectorAll(binding.selector)].filter((el) => el.getAttribute(attr) === group);
	}
	/** With `hash: true`, an address like #gallery-3 opens item 3 of that gallery. */
	function openFromHash(open) {
		const target = parseHash(location.hash);
		if (!target || Peekbox.current()) return;
		for (const [root, entry] of roots) for (const binding of entry.bindings) {
			if (binding.options.hash !== true) continue;
			const doc = root.nodeType === 9 ? root : root.ownerDocument || document;
			const list = groupList(doc, binding, target.name).filter((el) => !root.contains || root === doc || root.contains(el));
			const trigger = list[target.index];
			if (!trigger) continue;
			open(list, {
				...binding.options,
				hash: target.name,
				start: target.index,
				trigger
			});
			return;
		}
	}
	function watchHash(open) {
		const check = () => openFromHash(open);
		if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", check, { once: true });
		else setTimeout(check, 0);
		if (!watchingHash) {
			watchingHash = true;
			window.addEventListener("hashchange", check);
		}
	}
	function onClick(root, event, open) {
		if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		const entry = roots.get(root);
		if (!entry) return;
		const start = event.target?.nodeType === 1 ? event.target : event.target?.parentElement;
		if (!start) return;
		for (const binding of [...entry.bindings].reverse()) {
			const trigger = start.closest(binding.selector);
			if (!trigger || root.contains && !root.contains(trigger)) continue;
			if (trigger.closest(".peekbox")) return;
			event.preventDefault();
			const attr = binding.options.groupAttr || "data-peekbox";
			const group = trigger.getAttribute(attr);
			let list = [trigger];
			if (group) {
				list = groupList(trigger.ownerDocument || document, binding, group);
				if (!list.includes(trigger)) list = [trigger];
			}
			const options = {
				...binding.options,
				start: list.indexOf(trigger),
				trigger
			};
			if (options.hash === true) options.hash = group || false;
			open(list, options);
			return;
		}
	}
	/**
	* bind(selector, options) or bind(root, selector, options).
	* Returns a function that removes this binding.
	*/
	function bind(open, ...args) {
		if (!hasDOM) return () => {};
		let [root, selector, options] = args;
		if (typeof root === "string") {
			options = selector;
			selector = root;
			root = document;
		}
		if (!root || typeof root.addEventListener !== "function" || typeof selector !== "string" || !selector) return () => {};
		let entry = roots.get(root);
		if (!entry) {
			const listener = (event) => onClick(root, event, open);
			entry = {
				bindings: /* @__PURE__ */ new Set(),
				listener
			};
			roots.set(root, entry);
			root.addEventListener("click", listener);
		}
		const binding = {
			selector,
			options: options || {}
		};
		entry.bindings.add(binding);
		if (binding.options.hash === true) watchHash(open);
		return () => removeBinding(root, binding);
	}
	function removeBinding(root, binding) {
		const entry = roots.get(root);
		if (!entry) return;
		entry.bindings.delete(binding);
		if (!entry.bindings.size) {
			root.removeEventListener("click", entry.listener);
			roots.delete(root);
		}
	}
	/** Remove bindings: all of them, those for a selector, or those for a selector on a root. */
	function unbind(selector, root) {
		for (const [r, entry] of [...roots]) {
			if (root && r !== root) continue;
			for (const binding of [...entry.bindings]) if (!selector || binding.selector === selector) removeBinding(r, binding);
		}
	}
	/** Is `el` matched by any binding? */
	function isBound(el) {
		for (const [r, entry] of roots) for (const binding of entry.bindings) if (el.matches?.(binding.selector) && (!r.contains || r.contains(el))) return true;
		return false;
	}
	// src/slider/Slider.js
	/**
	* Slider: an in-page row of slides built on native scrolling with CSS
	* scroll snap, plus arrows, dots and thumbnails.
	*
	*   <div class="peekbox-slider">            (or any element)
	*     <div class="peekbox-slider__rail">    (optional; created if missing)
	*       <div>slide</div> <div>slide</div> …
	*
	*   const slider = new Slider(el, { thumbnails: 'strip' });
	*/
	var SLIDER_DEFAULTS = {
		/** Slide to show first. */
		start: 0,
		/** Previous / next buttons. */
		arrows: true,
		/** A dot per slide. */
		dots: false,
		/** Thumbnails under the slider: false | 'strip' | 'compact'. */
		thumbnails: false,
		/** From the last slide, "next" goes back to the first (and the other way round). */
		loop: false,
		/** 'auto' | 'ltr' | 'rtl'. */
		dir: "auto",
		/** Let a mouse drag the slides (touch always can). */
		mouseDrag: true,
		labels: {
			slider: "Slider",
			carousel: "carousel",
			slideRole: "slide",
			slide: "Slide {current} of {total}",
			prev: "Previous slide",
			next: "Next slide",
			goTo: "Show slide {n}",
			thumbnails: "Slide thumbnails"
		},
		/** Event listeners: { change, destroy }. */
		on: {}
	};
	var TYPING = "input, textarea, select, [contenteditable]:not([contenteditable=\"false\"])";
	var Slider = class Slider extends Emitter {
		static defaults = SLIDER_DEFAULTS;
		constructor(element, options = {}) {
			super();
			this.options = merge({}, Slider.defaults, options);
			this.root = typeof element === "string" ? hasDOM ? document.querySelector(element) : null : element;
			this.index = 0;
			this.cleanups = [];
			this.added = [];
			this.listen(this.options.on);
			if (!hasDOM || !this.root || this.root.peekboxSlider) {
				this.root = this.root && !this.root.peekboxSlider ? this.root : null;
				return;
			}
			this.root.peekboxSlider = this;
			this.#build();
			this.#attach();
			this.goTo(this.options.start | 0, { animate: false });
		}
		label(key, values) {
			return format(this.options.labels[key] ?? SLIDER_DEFAULTS.labels[key] ?? key, values);
		}
		get isRtl() {
			return this.dir === "rtl";
		}
		#build() {
			const root = this.root;
			this.dir = this.options.dir === "rtl" || this.options.dir === "ltr" ? this.options.dir : directionOf(root);
			this.hadClass = root.classList.contains("peekbox-slider");
			root.classList.add("peekbox-slider");
			root.classList.toggle("is-rtl", this.isRtl);
			this.originalAttrs = [
				"role",
				"aria-roledescription",
				"aria-label"
			].map((name) => [name, root.getAttribute(name)]);
			root.setAttribute("role", "region");
			root.setAttribute("aria-roledescription", this.label("carousel"));
			if (!root.getAttribute("aria-label")) root.setAttribute("aria-label", this.label("slider"));
			this.rail = root.querySelector(":scope > .peekbox-slider__rail");
			if (!this.rail) {
				this.rail = h("div", { class: "peekbox-slider__rail" });
				this.createdRail = true;
				this.rail.append(...root.childNodes);
				root.append(this.rail);
			}
			this.rail.setAttribute("tabindex", this.rail.getAttribute("tabindex") ?? "0");
			this.#readSlides();
			if (this.options.arrows) {
				this.prevButton = this.#arrow("prev");
				this.nextButton = this.#arrow("next");
				root.append(this.prevButton, this.nextButton);
				this.added.push(this.prevButton, this.nextButton);
			}
			if (this.options.dots) {
				this.dots = h("div", { class: "peekbox-slider__dots" });
				root.append(this.dots);
				this.added.push(this.dots);
			}
			if (this.options.thumbnails) {
				const style = this.options.thumbnails === "compact" ? "compact" : "strip";
				this.thumbs = h("div", {
					class: `peekbox-slider__thumbs peekbox-slider__thumbs--${style}`,
					role: "group",
					"aria-label": this.label("thumbnails")
				});
				root.append(this.thumbs);
				this.added.push(this.thumbs);
			}
			this.#buildIndicators();
		}
		#readSlides() {
			this.slides = [...this.rail.children].filter((el) => el.nodeType === 1 && !el.hidden);
			const total = this.slides.length;
			this.slides.forEach((slide, i) => {
				slide.classList.add("peekbox-slider__slide");
				slide.setAttribute("role", "group");
				slide.setAttribute("aria-roledescription", this.label("slideRole"));
				slide.setAttribute("aria-label", this.label("slide", {
					current: i + 1,
					total
				}));
			});
		}
		#arrow(name) {
			const label = this.label(name);
			const button = h("button", {
				type: "button",
				class: `peekbox-slider__arrow peekbox-slider__arrow--${name}`,
				"aria-label": label,
				title: label,
				html: icons[name]
			});
			button.addEventListener("click", () => name === "prev" ? this.prev() : this.next());
			return button;
		}
		#buildIndicators() {
			if (this.dots) this.dots.replaceChildren(...this.slides.map((slide, i) => {
				const dot = h("button", {
					type: "button",
					class: "peekbox-slider__dot",
					"aria-label": this.label("goTo", { n: i + 1 })
				});
				dot.addEventListener("click", () => this.goTo(i));
				return dot;
			}));
			if (this.thumbs) this.thumbs.replaceChildren(...this.slides.map((slide, i) => {
				const button = h("button", {
					type: "button",
					class: "peekbox-slider__thumb",
					"aria-label": this.label("goTo", { n: i + 1 })
				});
				const src = slide.getAttribute("data-thumb") || slide.querySelector("img")?.getAttribute("src") || "";
				if (src && isSafeUrl(src)) button.append(h("img", {
					src,
					alt: "",
					loading: "lazy",
					decoding: "async",
					draggable: "false"
				}));
				button.addEventListener("click", () => this.goTo(i));
				return button;
			}));
		}
		/** Re-read the slides after you add or remove some. */
		update() {
			if (!this.rail) return;
			this.#readSlides();
			this.#buildIndicators();
			this.index = clamp(this.index, 0, Math.max(0, this.slides.length - 1));
			this.#sync();
		}
		next() {
			if (!this.rail || !this.slides.length) return;
			if (this.#atEnd()) {
				if (this.options.loop) this.goTo(0);
				return;
			}
			this.goTo(this.index + 1);
		}
		prev() {
			if (!this.rail || !this.slides.length) return;
			if (this.#atStart()) {
				if (this.options.loop) this.goTo(this.slides.length - 1);
				return;
			}
			this.goTo(Math.min(this.index, this.#endIndex()) - 1);
		}
		/** The last slide that scrolling can bring to the start edge. */
		#endIndex() {
			const max = this.rail.scrollWidth - this.rail.clientWidth;
			const edge = this.#railEdge();
			for (let i = 0; i < this.slides.length; i++) if (Math.abs(this.rail.scrollLeft + (this.#edge(this.slides[i]) - edge)) >= max - 1) return i;
			return this.slides.length - 1;
		}
		/** Scroll to slide `index`. */
		goTo(index, { animate = true } = {}) {
			if (!this.rail || !this.slides.length) return;
			const target = clamp(Number(index) || 0, 0, this.slides.length - 1);
			const slide = this.slides[Math.min(target, this.#endIndex())];
			const delta = this.#edge(slide) - this.#railEdge();
			const smooth = animate && !reducedMotion();
			if (Math.abs(delta) > .5) {
				if (smooth) {
					this.scrolling = true;
					clearTimeout(this.scrollTimer);
					this.scrollTimer = setTimeout(() => this.#scrollDone(), 1500);
				}
				this.rail.scrollBy({
					left: delta,
					behavior: smooth ? "smooth" : "auto"
				});
			}
			this.#setIndex(target);
		}
		#edge(el) {
			const r = el.getBoundingClientRect();
			return this.isRtl ? r.right : r.left;
		}
		#railEdge() {
			const r = this.rail.getBoundingClientRect();
			const style = getComputedStyle(this.rail);
			const pad = parseFloat(this.isRtl ? style.scrollPaddingRight : style.scrollPaddingLeft) || 0;
			return this.isRtl ? r.right - pad : r.left + pad;
		}
		#atStart() {
			return Math.abs(this.rail.scrollLeft) < 2;
		}
		#atEnd() {
			return Math.abs(this.rail.scrollLeft) + this.rail.clientWidth >= this.rail.scrollWidth - 2;
		}
		#scrollDone() {
			clearTimeout(this.scrollTimer);
			if (!this.scrolling || !this.rail) return;
			this.scrolling = false;
			this.#updateArrows();
		}
		/** Work out the current slide from the scroll position. */
		#sync() {
			if (!this.rail || !this.slides.length) return;
			if (this.scrolling) {
				this.#updateArrows();
				return;
			}
			const edge = this.#railEdge();
			let best = 0;
			let bestDistance = 1e400;
			this.slides.forEach((slide, i) => {
				const distance = Math.abs(this.#edge(slide) - edge);
				if (distance < bestDistance) {
					bestDistance = distance;
					best = i;
				}
			});
			if (this.#atEnd() && !this.#atStart() && this.scrolledByUser) best = Math.max(best, this.#lastReachable());
			this.#setIndex(best);
		}
		#lastReachable() {
			const edge = this.isRtl ? this.rail.getBoundingClientRect().left : this.rail.getBoundingClientRect().right;
			let last = this.index;
			this.slides.forEach((slide, i) => {
				const r = slide.getBoundingClientRect();
				if (this.isRtl ? r.left >= edge - 2 : r.right <= edge + 2) last = i;
			});
			return last;
		}
		#setIndex(index) {
			const previous = this.index;
			this.index = index;
			this.slides.forEach((slide, i) => slide.classList.toggle("is-current", i === index));
			[...this.dots?.children || []].forEach((dot, i) => {
				dot.classList.toggle("is-current", i === index);
				if (i === index) dot.setAttribute("aria-current", "true");
				else dot.removeAttribute("aria-current");
			});
			const thumbs = [...this.thumbs?.children || []];
			thumbs.forEach((thumb, i) => {
				thumb.classList.toggle("is-current", i === index);
				if (i === index) thumb.setAttribute("aria-current", "true");
				else thumb.removeAttribute("aria-current");
			});
			const current = thumbs[index];
			if (current && this.thumbs.scrollWidth > this.thumbs.clientWidth) {
				const t = this.thumbs.getBoundingClientRect();
				const c = current.getBoundingClientRect();
				this.thumbs.scrollBy({
					left: c.left + c.width / 2 - (t.left + t.width / 2),
					behavior: reducedMotion() ? "auto" : "smooth"
				});
			}
			this.#updateArrows();
			if (previous !== index) this.emit("change", index, previous);
		}
		#updateArrows() {
			if (!this.prevButton || !this.rail) return;
			const loop = this.options.loop && this.slides.length > 1;
			const scrollable = this.rail.scrollWidth > this.rail.clientWidth + 2;
			const set = (button, off) => off ? button.setAttribute("aria-disabled", "true") : button.removeAttribute("aria-disabled");
			set(this.prevButton, !loop && (!scrollable || this.#atStart()));
			set(this.nextButton, !loop && (!scrollable || this.#atEnd()));
			this.root.classList.toggle("is-static", !scrollable);
		}
		#attach() {
			const on = (target, type, fn, opts) => {
				target.addEventListener(type, fn, opts);
				this.cleanups.push(() => target.removeEventListener(type, fn, opts));
			};
			on(this.rail, "scroll", () => {
				cancelAnimationFrame(this.frame);
				this.frame = requestAnimationFrame(() => this.#sync());
			}, { passive: true });
			on(this.rail, "scrollend", () => {
				if (this.scrolling) this.#scrollDone();
				else this.#sync();
			});
			const userScroll = () => {
				this.scrolledByUser = true;
				this.scrolling = false;
			};
			on(this.rail, "pointerdown", userScroll, { passive: true });
			on(this.rail, "wheel", userScroll, { passive: true });
			on(this.rail, "touchstart", userScroll, { passive: true });
			on(this.root, "keydown", (event) => {
				if (event.defaultPrevented || event.target.closest?.(TYPING)) return;
				const back = this.isRtl ? "ArrowRight" : "ArrowLeft";
				const forward = this.isRtl ? "ArrowLeft" : "ArrowRight";
				if (event.key === back) this.prev();
				else if (event.key === forward) this.next();
				else return;
				event.preventDefault();
			});
			if (typeof ResizeObserver !== "undefined") {
				const observer = new ResizeObserver(() => this.#updateArrows());
				observer.observe(this.rail);
				this.cleanups.push(() => observer.disconnect());
			}
			if (this.options.mouseDrag) this.#mouseDrag(on);
		}
		/** Drag with the mouse; a drag never counts as a click on a link inside. */
		#mouseDrag(on) {
			let drag = null;
			let suppress = false;
			const view = this.root.ownerDocument.defaultView || window;
			const move = (event) => {
				if (!drag || event.pointerId !== drag.id) return;
				const dx = event.clientX - drag.x;
				if (!drag.moved && Math.abs(dx) < 6) return;
				if (!drag.moved) {
					drag.moved = true;
					this.root.classList.add("is-dragging");
				}
				this.rail.scrollLeft = drag.scroll - dx;
			};
			const stop = () => {
				view.removeEventListener("pointermove", move);
				view.removeEventListener("pointerup", end);
				view.removeEventListener("pointercancel", end);
			};
			const end = (event) => {
				if (!drag || event.pointerId !== drag.id) return;
				stop();
				const { moved, from } = drag;
				const dx = event.clientX - drag.x;
				drag = null;
				if (!moved || !this.rail) return;
				suppress = true;
				setTimeout(() => suppress = false, 0);
				this.root.classList.remove("is-dragging");
				this.#sync();
				const forward = this.isRtl ? dx > 0 : dx < 0;
				let target = this.index;
				if (Math.abs(dx) > 40 && target === from) target += forward ? 1 : -1;
				this.goTo(target);
			};
			this.cleanups.push(stop);
			on(this.rail, "pointerdown", (event) => {
				if (event.pointerType !== "mouse" || event.button !== 0 || event.target.closest?.(TYPING)) return;
				drag = {
					x: event.clientX,
					scroll: this.rail.scrollLeft,
					moved: false,
					id: event.pointerId,
					from: this.index
				};
				view.addEventListener("pointermove", move);
				view.addEventListener("pointerup", end);
				view.addEventListener("pointercancel", end);
			});
			on(this.rail, "click", (event) => {
				if (!suppress) return;
				suppress = false;
				event.preventDefault();
				event.stopPropagation();
			}, true);
			on(this.rail, "dragstart", (event) => {
				if (event.target.closest?.("a, img")) event.preventDefault();
			});
		}
		/** Remove everything the slider added. */
		destroy() {
			if (!this.root) return;
			for (const cleanup of this.cleanups) cleanup();
			this.cleanups = [];
			clearTimeout(this.scrollTimer);
			cancelAnimationFrame(this.frame);
			this.scrolling = false;
			for (const el of this.added) el.remove();
			this.added = [];
			for (const slide of this.slides || []) {
				slide.classList.remove("peekbox-slider__slide", "is-current");
				for (const name of [
					"role",
					"aria-roledescription",
					"aria-label"
				]) slide.removeAttribute(name);
			}
			if (this.createdRail) this.rail.replaceWith(...this.rail.childNodes);
			else if (this.rail.getAttribute("tabindex") === "0") this.rail.removeAttribute("tabindex");
			for (const [name, value] of this.originalAttrs) if (value === null) this.root.removeAttribute(name);
			else this.root.setAttribute(name, value);
			if (!this.hadClass) this.root.classList.remove("peekbox-slider");
			this.root.classList.remove("is-rtl", "is-static", "is-dragging");
			delete this.root.peekboxSlider;
			this.root = null;
			this.rail = null;
			this.emit("destroy");
			this.clear();
		}
	};
	// src/index.js
	var open = (list, options) => new Peekbox(list, options);
	Peekbox.bind = (...args) => bind(open, ...args);
	Peekbox.unbind = unbind;
	Peekbox.isBound = isBound;
	Peekbox.Slider = Slider;
	Peekbox.sanitizeHtml = sanitizeHtml;
	Peekbox.icons = icons;
	var src_default = Peekbox;
	exports.Peekbox = Peekbox;
	exports.Slider = Slider;
	exports.VERSION = VERSION;
	exports.default = src_default;
	exports.icons = icons;
	exports.sanitizeHtml = sanitizeHtml;
});
(function(w) {
	if (!w || !w.Peekbox) return;
	var mine = w.Peekbox.default || w.Peekbox;
	var previous = w.__peekboxPrevious;
	try {
		delete w.__peekboxPrevious;
	} catch (e) {
		w.__peekboxPrevious = void 0;
	}
	var newer = function(a, b) {
		a = String(a || "0").split(".");
		b = String(b || "0").split(".");
		for (var i = 0; i < 3; i++) {
			var d = (parseInt(a[i], 10) || 0) - (parseInt(b[i], 10) || 0);
			if (d) return d > 0;
		}
		return false;
	};
	mine.noConflict = function() {
		if (w.Peekbox === mine) w.Peekbox = previous;
		return mine;
	};
	w.Peekbox = typeof previous === "function" && typeof previous.bind === "function" && typeof previous.version === "string" && !newer(mine.version, previous.version) ? previous : mine;
})(typeof window !== "undefined" ? window : null);
