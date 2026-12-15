PDF.js 6.5.438 viewer, legacy build (https://github.com/mozilla/pdf.js, Apache-2.0, see LICENSE).

How this copy was made (repeat for the next upgrade):
- generic-legacy/pdf.js and pdf.worker.js: pdfjs-dist <version> legacy/build/pdf.min.mjs and pdf.worker.min.mjs, renamed .mjs -> .js (some servers send .mjs with a type browsers refuse for modules).
- generic-legacy/viewer.js: web/viewer.mjs from the release zip pdfjs-<version>-legacy-dist.zip (sourceMappingURL line removed).
- web/: images, locale, cmaps, standard_fonts, iccs and wasm (without quickjs-eval.*: scripting is off) from the same zip.
- web/viewer.html: stock, with the two script paths pointed at ../generic-legacy/, custom.js added after them, and 'unsafe-inline' added to the CSP style-src (custom.js and the Document Library block add <style> elements).
- web/viewer.css: stock, plus #cursorSelectTool { display: none; } at the top.
- web/custom.js: b-blocks code (query args -> viewer options, toolbar theme, extra buttons). It sets workerSrc to ../generic-legacy/pdf.worker.js and enableScripting to false.
