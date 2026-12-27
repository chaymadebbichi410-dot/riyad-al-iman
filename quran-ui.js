/* ==========================================
   🌙 رياض الإيمان
   واجهة القرآن الكريم وفهرس السور
   نسخة مصححة ومتوافقة مع QURAN_INDEX
========================================== */

"use strict";

(function () {

    const rawSurahs = window.QURAN_INDEX || [];

    const contentSection = document.getElementById("contentSection");
    const contentTitle = document.getElementById("contentTitle");
    const contentList = document.getElementById("contentList");
    const searchInput = document.getElementById("searchInput");

    let currentView = "index";

    /* ==========================================
       تحويل بيانات السور إلى صيغة موحدة
    ========================================== */

    const surahs = rawSurahs.map((surah, index) => {

        // الصيغة الموجودة في quran-extra.js:
        // ["الفاتحة", 7, "مكية"]

        if (Array.isArray(surah)) {
            return {
                number: index + 1,
                name: surah[0],
                versesCount: surah[1],
                revelation: surah[2]
            };
        }

        // دعم الصيغة الكائنية أيضاً
        return {
            number: Number(surah.number) || index + 1,
            name: surah.name || "",
            versesCount: surah.versesCount ?? surah.verses ?? 0,
            revelation: surah.revelation || surah.type || ""
        };
    });

    /* ==========================================
       أدوات مساعدة
    ========================================== */

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[character];
        });
    }

    function showQuranSection() {

        if (contentSection) {
            contentSection.hidden = false;

            contentSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }

        const quizSection = document.getElementById("quizSection");

        if (quizSection) {
            quizSection.hidden = true;
        }
    }

    /* ==========================================
       عرض فهرس السور الـ114
    ========================================== */

    function displaySurahs(filter = "") {

        if (!contentList || !contentTitle) return;

        currentView = "index";

        contentTitle.textContent = "🌙 فهرس سور القرآن الكريم";

        const query = String(filter).trim().toLowerCase();

        const results = surahs.filter(surah => {

            return (
                surah.name.toLowerCase().includes(query) ||
                String(surah.number).includes(query)
            );

        });

        if (!results.length) {

            contentList.innerHTML = `
                <div class="empty-message">
                    <h3>لم نجد السورة المطلوبة</h3>
                    <p>جرّب كتابة اسم آخر.</p>
                </div>
            `;

            return;
        }

        contentList.innerHTML = `

            <div class="quran-intro">

                <div class="quran-intro-icon">📖</div>

                <h2>القرآن الكريم</h2>

                <p>كتاب الله الكريم، هداية ورحمة للعالمين.</p>

                <div class="quran-statistics">

                    <div>
                        <strong>114</strong>
                        <span>سورة</span>
                    </div>

                    <div>
                        <strong>30</strong>
                        <span>جزءاً</span>
                    </div>

                    <div>
                        <strong>604</strong>
                        <span>صفحة</span>
                    </div>

                </div>

                <p class="quran-total-count">
                    عدد السور المعروضة: ${results.length} من ${surahs.length}
                </p>

            </div>

            <div class="quran-surahs-grid">

                ${results.map(surah => `

                    <button
                        class="quran-surah-card"
                        data-quran-surah="${surah.number}"
                        type="button"
                    >

                        <span class="quran-surah-number">
                            ${surah.number}
                        </span>

                        <span class="quran-surah-info">

                            <strong>
                                ${escapeHTML(surah.name)}
                            </strong>

                            <small>
                                ${surah.versesCount} آية
                                ·
                                ${escapeHTML(surah.revelation)}
                            </small>

                        </span>

                        <span class="quran-surah-arrow">←</span>

                    </button>

                `).join("")}

            </div>
        `;

    }

    /* ==========================================
       عرض معلومات سورة محددة
    ========================================== */

    function displaySurah(number) {

        const surah = surahs.find(item => item.number === number);

        if (!surah || !contentList || !contentTitle) return;

        currentView = "details";

        contentTitle.textContent = "سورة " + surah.name;

        contentList.innerHTML = `

            <article class="quran-surah-details">

                <button
                    class="quran-back-button"
                    data-quran-back
                    type="button"
                >
                    → العودة إلى فهرس السور
                </button>

                <div class="quran-bismillah">
                    ﷽
                </div>

                <div class="quran-surah-heading">

                    <span>السورة رقم ${surah.number}</span>

                    <h2>
                        سورة ${escapeHTML(surah.name)}
                    </h2>

                    <p>
                        ${escapeHTML(surah.revelation)}
                        ·
                        ${surah.versesCount} آية
                    </p>

                </div>

                <div class="quran-surah-information">

                    <div>
                        <span>رقم السورة</span>
                        <strong>${surah.number}</strong>
                    </div>

                    <div>
                        <span>عدد الآيات</span>
                        <strong>${surah.versesCount}</strong>
                    </div>

                    <div>
                        <span>نوع النزول</span>
                        <strong>${escapeHTML(surah.revelation)}</strong>
                    </div>

                </div>

                <div class="quran-note">

                    <h3>📖 حول السورة</h3>

                    <p>
                        أنت الآن في صفحة معلومات سورة
                        ${escapeHTML(surah.name)}.
                    </p>

                    <p>
                        هذا الفهرس يعرض معلومات السورة فقط،
                        ولا يعرض نص الآيات أو تفسيرها بعد.
                    </p>

                </div>

            </article>

        `;

        showQuranSection();

    }

    /* ==========================================
       فتح قسم القرآن الكريم
    ========================================== */

    document.addEventListener("click", function (event) {

        const target = event.target;

        if (!(target instanceof Element)) return;

        const button = target.closest(
            '.category[data-category="quran"]'
        );

        if (!button) return;

        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();

        if (surahs.length !== 114) {

            console.error(
                "عدد السور المحمّلة:",
                surahs.length
            );

            alert(
                "تعذر تحميل جميع السور. عدد السور الموجودة: " +
                surahs.length
            );

            return;
        }

        if (searchInput) {
            searchInput.value = "";
        }

        displaySurahs();

        showQuranSection();

    }, true);

    /* ==========================================
       الضغط على السورة أو زر الرجوع
    ========================================== */

    document.addEventListener("click", function (event) {

        const target = event.target;

        if (!(target instanceof Element)) return;

        const surahButton = target.closest("[data-quran-surah]");

        if (surahButton) {

            const number = Number(
                surahButton.dataset.quranSurah
            );

            if (Number.isInteger(number)) {
                displaySurah(number);
            }

            return;
        }

        const backButton = target.closest("[data-quran-back]");

        if (backButton) {

            displaySurahs();

            showQuranSection();

        }

    });

    /* ==========================================
       البحث داخل فهرس السور
    ========================================== */

    if (searchInput) {

        searchInput.addEventListener("input", function () {

            if (currentView !== "index") return;

            if (
                contentTitle &&
                contentTitle.textContent.includes("فهرس سور القرآن")
            ) {
                displaySurahs(searchInput.value);
            }

        });

    }

    /* ==========================================
       التحقق من تحميل البيانات
    ========================================== */

    if (surahs.length === 114) {

        console.log(
            "🌙 تم تحميل جميع سور القرآن الكريم:",
            surahs.length
        );

    } else {

        console.error(
            "عدد السور غير صحيح. العدد الحالي:",
            surahs.length,
            "والعدد المطلوب: 114"
        );

    }

})();