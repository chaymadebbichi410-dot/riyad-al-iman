/* ==========================================
   🌙 رياض الإيمان
   مشغل القرآن الكريم برواية قالون عن نافع
========================================== */

"use strict";

(function () {

    const API = "https://api.quranpedia.net/v2";

    const contentList = document.getElementById("contentList");
    const contentTitle = document.getElementById("contentTitle");

    let recitationsPromise = null;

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

    async function fetchJSON(url) {

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("تعذر الاتصال بمصدر التلاوة.");
        }

        return await response.json();
    }

    function getCurrentSurahNumber() {

        const index = window.QURAN_INDEX || [];

        const title = contentTitle
            ? contentTitle.textContent.trim()
            : "";

        const name = title.replace(/^سورة\s*/, "").trim();

        const number = index.findIndex(item => {

            const surahName = Array.isArray(item)
                ? item[0]
                : item.name;

            return surahName === name;

        });

        return number >= 0 ? number + 1 : null;
    }

    /* ==========================================
       جلب قائمة التلاوات برواية قالون
    ========================================== */

    async function getQalunRecitations() {

        if (!recitationsPromise) {

            recitationsPromise = fetchJSON(
                API + "/recitations?files=surah&riwayah=qalun&timings=any"
            ).then(result => {

                const list = result.data || [];

                return list.filter(item =>
                    item.riwayah === "qalun" &&
                    item.files === "surah" &&
                    Number(item.id) > 0
                );

            }).catch(error => {

                recitationsPromise = null;
                throw error;

            });

        }

        return recitationsPromise;
    }

    /* ==========================================
       التحقق من توفر السورة في التلاوة
    ========================================== */

    function hasSurah(recitation, number) {

        const available = recitation.surahs;
        const audioOnly = recitation.surahs_audio_only;

        if (
            Array.isArray(available) &&
            available.includes(number)
        ) {
            return true;
        }

        if (
            Array.isArray(audioOnly) &&
            audioOnly.includes(number)
        ) {
            return true;
        }

        // إذا لم ترسل الواجهة قائمة السور،
        // سنختبر توفر ملف الصوت مباشرة.
        if (!Array.isArray(available) &&
            !Array.isArray(audioOnly)) {
            return true;
        }

        return false;
    }

    /* ==========================================
       جلب رابط الصوت والتحقق من الرواية
    ========================================== */

    async function getSurahAudio(recitationId, number) {

        const result = await fetchJSON(
            API + "/recitations/" +
            encodeURIComponent(recitationId) +
            "/surahs/" +
            encodeURIComponent(number)
        );

        const audio = result.data;
        const actualRecitation = result.meta?.recitation;

        if (
            !audio ||
            !audio.url ||
            !actualRecitation ||
            actualRecitation.riwayah !== "qalun"
        ) {
            throw new Error(
                "تعذر التحقق من أن التسجيل برواية قالون."
            );
        }

        if (
            !audio.url.startsWith("https://") ||
            !Number.isInteger(audio.surah) ||
            audio.surah !== number
        ) {
            throw new Error("رابط التلاوة غير صالح.");
        }

        return {
            url: audio.url,
            reciter: actualRecitation.reciter_ar ||
                     actualRecitation.name_ar ||
                     "قارئ برواية قالون",
            title: actualRecitation.name_ar ||
                   "رواية قالون عن نافع"
        };
    }

    /* ==========================================
       إنشاء واجهة المشغل
    ========================================== */

    function createPlayer(reader, number) {

        const header = reader.querySelector(
            ".qalun-reader-header"
        );

        if (!header) return;

        if (header.querySelector(".qalun-audio-player")) {
            return;
        }

        const player = document.createElement("div");

        player.className = "qalun-audio-player";

        player.innerHTML = `

            <div class="qalun-audio-title">
                <span>🎧</span>
                <div>
                    <h3>استماع إلى القرآن الكريم</h3>
                    <p>رواية قالون عن نافع</p>
                </div>
            </div>

            <label for="qalunReciterSelect">
                اختاري القارئ:
            </label>

            <select
                id="qalunReciterSelect"
                class="qalun-reciter-select"
            >
                <option value="">جارٍ تحميل القراء...</option>
            </select>

            <audio
                class="qalun-audio-element"
                controls
                preload="none"
                playsinline
            >
                المتصفح لا يدعم تشغيل الصوت.
            </audio>

            <p class="qalun-audio-status" aria-live="polite">
                جارٍ البحث عن التلاوات المتوفرة...
            </p>

            <small class="qalun-audio-credit">
                مصدر الصوت: Quranpedia API
            </small>

        `;

        header.appendChild(player);

        initializePlayer(player, number);

    }

    /* ==========================================
       تشغيل التلاوة
    ========================================== */

    async function initializePlayer(player, number) {

        const select = player.querySelector(
            ".qalun-reciter-select"
        );

        const audio = player.querySelector(
            ".qalun-audio-element"
        );

        const status = player.querySelector(
            ".qalun-audio-status"
        );

        try {

            const allRecitations = await getQalunRecitations();

            if (!player.isConnected) return;

            const available = allRecitations.filter(item =>
                hasSurah(item, number)
            );

            if (!available.length) {

                select.innerHTML = `
                    <option value="">
                        لا توجد تلاوة متاحة لهذه السورة
                    </option>
                `;

                status.textContent =
                    "لم نجد تسجيلاً متاحاً لهذه السورة برواية قالون.";

                return;
            }

            select.innerHTML = available.map(item => `

                <option value="${Number(item.id)}">
                    ${escapeHTML(item.reciter_ar || item.name_ar)}
                </option>

            `).join("");

            async function loadSelectedRecitation() {

                const id = Number(select.value);

                if (!id) return;

                audio.pause();
                audio.removeAttribute("src");
                audio.load();

                status.textContent =
                    "⏳ جارٍ تجهيز التلاوة والتحقق من الرواية...";

                select.disabled = true;

                try {

                    const recording = await getSurahAudio(id, number);

                    if (!player.isConnected) return;

                    audio.src = recording.url;
                    audio.load();

                    status.textContent =
                        "التلاوة: " + recording.title;

                } catch (error) {

                    console.error(error);

                    status.textContent = error.message;

                } finally {

                    select.disabled = false;

                }
            }

            select.addEventListener(
                "change",
                loadSelectedRecitation
            );

            await loadSelectedRecitation();

        } catch (error) {

            console.error("Qalun audio:", error);

            status.textContent =
                "تعذر تحميل قائمة التلاوات. تأكدي من اتصال الإنترنت.";

            select.innerHTML = `
                <option value="">
                    تعذر تحميل القراء
                </option>
            `;

        }
    }

    /* ==========================================
       مراقبة فتح السور وإضافة المشغل
    ========================================== */

    function checkReader() {

        if (!contentList) return;

        const reader = contentList.querySelector(
            ".qalun-reader"
        );

        if (!reader) return;

        const number = getCurrentSurahNumber();

        if (!number) return;

        const header = reader.querySelector(
            ".qalun-reader-header"
        );

        if (!header || header.dataset.audioReady === "yes") {
            return;
        }

        header.dataset.audioReady = "yes";

        createPlayer(reader, number);

    }

    if (contentList) {

        const observer = new MutationObserver(() => {
            checkReader();
        });

        observer.observe(contentList, {
            childList: true,
            subtree: true
        });

        checkReader();

    }

    console.log(
        "🎧 مشغل رواية قالون جاهز."
    );

})();