/* ==========================================
   🌙 رياض الإيمان
   القرآن الكريم برواية قالون عن نافع
   النص + التفسير الميسر + التخزين المحلي
========================================== */

"use strict";

(function () {

    const API = "https://api.quranpedia.net/v2";

    const CACHE_DB = "RiyadAlImanQalun";
    const CACHE_STORE = "quran";

    const contentList = document.getElementById("contentList");
    const contentTitle = document.getElementById("contentTitle");

    let currentSurah = null;
    let mushafFontLoaded = false;

    /* ==========================================
       أدوات مساعدة
    ========================================== */

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    function showMessage(message) {
        if (!contentList) return;

        contentList.innerHTML = `
            <div class="qalun-message">
                ${escapeHTML(message)}
            </div>
        `;
    }

    /* ==========================================
       قاعدة التخزين المحلي IndexedDB
    ========================================== */

    function openDatabase() {

        return new Promise((resolve, reject) => {

            if (!window.indexedDB) {
                reject(new Error("IndexedDB غير متاح"));
                return;
            }

            const request = indexedDB.open(CACHE_DB, 1);

            request.onupgradeneeded = function () {

                const db = request.result;

                if (!db.objectStoreNames.contains(CACHE_STORE)) {
                    db.createObjectStore(CACHE_STORE);
                }
            };

            request.onsuccess = () => resolve(request.result);

            request.onerror = () => reject(request.error);

        });
    }

    async function saveCache(key, value) {

        try {

            const db = await openDatabase();

            return new Promise((resolve, reject) => {

                const transaction = db.transaction(
                    CACHE_STORE,
                    "readwrite"
                );

                transaction.objectStore(CACHE_STORE).put(value, key);

                transaction.oncomplete = () => {
                    db.close();
                    resolve(true);
                };

                transaction.onerror = () => {
                    db.close();
                    reject(transaction.error);
                };

            });

        } catch (error) {

            console.warn("تعذر حفظ المحتوى محلياً:", error);

        }
    }

    async function readCache(key) {

        try {

            const db = await openDatabase();

            return new Promise((resolve, reject) => {

                const transaction = db.transaction(
                    CACHE_STORE,
                    "readonly"
                );

                const request = transaction
                    .objectStore(CACHE_STORE)
                    .get(key);

                request.onsuccess = () => {
                    const result = request.result;
                    db.close();
                    resolve(result);
                };

                request.onerror = () => {
                    db.close();
                    reject(request.error);
                };

            });

        } catch (error) {

            console.warn("تعذر قراءة التخزين المحلي:", error);
            return null;

        }
    }

    /* ==========================================
       جلب البيانات من المصدر
    ========================================== */

    async function fetchJSON(url) {

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("فشل الاتصال بالمصدر: " + response.status);
        }

        return await response.json();
    }

    /* ==========================================
       تحميل خط رواية قالون
    ========================================== */

    async function loadQalunFont() {

        if (mushafFontLoaded) return;

        try {

            const result = await fetchJSON(
                API + "/mushafs/qalun"
            );

            const fontURL = result.data.font_woff2_url;

            if (!fontURL ||
                !fontURL.startsWith("https://api.quranpedia.net/fonts/")) {
                throw new Error("رابط خط قالون غير صالح");
            }

            const style = document.createElement("style");

            style.textContent = `
                @font-face {
                    font-family: "QalunQuran";
                    src: url("${fontURL}") format("woff2");
                    font-display: swap;
                }

                .qalun-ayah-text {
                    font-family: "QalunQuran", serif;
                }
            `;

            document.head.appendChild(style);

            if (document.fonts) {
                await document.fonts.load(
                    '30px "QalunQuran"'
                );
            }

            mushafFontLoaded = true;

        } catch (error) {

            console.error("خط قالون:", error);

        }
    }

    /* ==========================================
       جلب سورة كاملة
    ========================================== */

    async function getSurah(number) {

        const cacheKey = "surah_" + number;

        // استعمال النسخة المحفوظة دون إنترنت
        const cached = await readCache(cacheKey);

        if (!navigator.onLine) {

            if (cached) return cached;

            throw new Error(
                "هذه السورة لم يتم تحميلها سابقاً. اتصل بالإنترنت أولاً."
            );
        }

        try {

            const result = await fetchJSON(
                API + "/surahs/" + number + "/ayahs?mushaf=qalun"
            );

            if (!Array.isArray(result.data) || !result.data.length) {
                throw new Error("لم يتم العثور على آيات السورة");
            }

            const surahData = {
                number: number,
                name: result.data[0].surah_name_ar || "",
                ayahs: result.data
            };

            await saveCache(cacheKey, surahData);

            return surahData;

        } catch (error) {

            if (cached) return cached;

            throw error;
        }
    }

    /* ==========================================
       جلب التفسير الميسر لآية
    ========================================== */

    async function getTafsir(key) {

        const cacheKey = "tafsir_" + key;

        const cached = await readCache(cacheKey);

        if (!navigator.onLine) {

            if (cached) return cached;

            throw new Error(
                "التفسير غير محفوظ. اتصل بالإنترنت لتحميله."
            );
        }

        try {

            const result = await fetchJSON(
                API + "/ayahs/" + key +
                "?mushaf=qalun&tafsirs=ar"
            );

            const tafsir = result.data?.tafsirs?.[0];

            if (!tafsir || !tafsir.text) {
                throw new Error("التفسير غير متوفر لهذه الآية");
            }

            const saved = {
                title: "التفسير الميسر",
                text: tafsir.text
            };

            await saveCache(cacheKey, saved);

            return saved;

        } catch (error) {

            if (cached) return cached;

            throw error;
        }
    }

    /* ==========================================
       عرض آيات السورة
    ========================================== */

    async function displayQalunSurah(number) {

        if (!contentList || !contentTitle) return;

        currentSurah = number;

        contentTitle.textContent = "تحميل سورة القرآن الكريم...";

        showMessage("⏳ جارٍ تحميل آيات السورة برواية قالون...");

        await loadQalunFont();

        try {

            const surah = await getSurah(number);

            if (currentSurah !== number) return;

            contentTitle.textContent =
                "سورة " + (surah.name || getSurahName(number));

            contentList.innerHTML = `

                <section class="qalun-reader">

                    <div class="qalun-reader-header">

                        <h2>
                            سورة ${escapeHTML(
                                surah.name || getSurahName(number)
                            )}
                        </h2>

                        <p>رواية قالون عن نافع</p>

                        <p>
                            عدد الآيات: ${surah.ayahs.length}
                        </p>

                        <p class="qalun-cache-status">
                            ${navigator.onLine
                                ? "يمكن حفظ هذه السورة للقراءة دون إنترنت."
                                : "📥 تعرض النسخة المحفوظة على جهازك."}
                        </p>

                    </div>

                    <div class="qalun-bismillah">
                        ${number === 1 || number === 9 ? "" : "﷽"}
                    </div>

                    <div class="qalun-ayahs">

                        ${surah.ayahs.map(ayah => `

                            <article class="qalun-ayah-card">

                                <p class="qalun-ayah-text">
                                    ${escapeHTML(ayah.text)}
                                    <span class="qalun-ayah-number">
                                        ${Number(ayah.ayah).toLocaleString("ar")}
                                    </span>
                                </p>

                                <button
                                    class="qalun-tafsir-button"
                                    type="button"
                                    data-qalun-tafsir="${number}:${ayah.ayah}"
                                >
                                    📖 التفسير الميسر
                                </button>

                                <div
                                    class="qalun-tafsir-result"
                                    id="tafsir-${number}-${ayah.ayah}"
                                    hidden
                                ></div>

                            </article>

                        `).join("")}

                    </div>

                    <div class="qalun-source">
                        مصدر النص: Quranpedia API
                        · رواية قالون عن نافع.
                        <br>
                        التفسير: التفسير الميسر.
                    </div>

                    <button
                        class="qalun-back-index"
                        type="button"
                        data-quran-back
                    >
                        ← العودة إلى فهرس السور
                    </button>

                </section>
            `;

        } catch (error) {

            console.error(error);

            contentTitle.textContent = "تعذر تحميل السورة";

            showMessage(error.message);

        }
    }

    /* ==========================================
       اسم السورة من الفهرس الموجود
    ========================================== */

    function getSurahName(number) {

        const index = window.QURAN_INDEX || [];

        const item = index[number - 1];

        if (Array.isArray(item)) return item[0];

        if (item && item.name) return item.name;

        return "القرآن الكريم";
    }

    /* ==========================================
       فتح التفسير عند الضغط
    ========================================== */

    async function openTafsir(button) {

        const key = button.dataset.qalunTafsir;

        const parts = key.split(":");

        const resultElement = document.getElementById(
            "tafsir-" + parts[0] + "-" + parts[1]
        );

        if (!resultElement) return;

        if (!resultElement.hidden) {

            resultElement.hidden = true;
            button.textContent = "📖 التفسير الميسر";

            return;
        }

        resultElement.hidden = false;

        resultElement.innerHTML =
            '<p class="qalun-loading">⏳ جارٍ تحميل التفسير...</p>';

        button.textContent = "إخفاء التفسير";

        try {

            const tafsir = await getTafsir(key);

            resultElement.innerHTML = `
                <h4>${escapeHTML(tafsir.title)}</h4>
                <p>${escapeHTML(tafsir.text)}</p>
                <small>المصدر: التفسير الميسر عبر Quranpedia.</small>
            `;

        } catch (error) {

            resultElement.innerHTML = `
                <p>${escapeHTML(error.message)}</p>
            `;

        }
    }

    /* ==========================================
       أحداث التطبيق
    ========================================== */

    document.addEventListener("click", function (event) {

        const target = event.target;

        if (!(target instanceof Element)) return;

        const surahButton = target.closest("[data-quran-surah]");

        if (surahButton) {

            const number = Number(
                surahButton.dataset.quranSurah
            );

            if (Number.isInteger(number) && number >= 1 && number <= 114) {
                displayQalunSurah(number);
            }

            return;
        }

        const tafsirButton = target.closest("[data-qalun-tafsir]");

        if (tafsirButton) {
            openTafsir(tafsirButton);
        }

    });

    /* ==========================================
       تهيئة الملف
    ========================================== */

    console.log(
        "🌙 تم تجهيز قارئ القرآن برواية قالون عن نافع."
    );

})();