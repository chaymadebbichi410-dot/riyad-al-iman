/* ==========================================
   🌿 رياض الإيمان
   واجهة رياض الصالحين الكاملة
   عرض الفهرس والأبواب والآيات والأحاديث
========================================== */

"use strict";

(function () {

    // قراءة الفهرس وقت الحاجة، وليس عند تحميل الملف فقط
    function getIndex() {
        return Array.isArray(window.RIYAD_INDEX)
            ? window.RIYAD_INDEX
            : [];
    }

    // قراءة بيانات الأبواب
    function getRiyadData() {
        return Array.isArray(window.RIYAD_DATA)
            ? window.RIYAD_DATA
            : [];
    }

    // حماية النصوص قبل عرضها في HTML
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[char];
        });
    }

    // عرض النصوص مع المحافظة على الأسطر
    function safeText(value) {
        return escapeHTML(value).replace(/\n/g, "<br>");
    }

    // الحصول على عناصر التطبيق
    function getElements() {
        return {
            section: document.getElementById("contentSection"),
            title: document.getElementById("contentTitle"),
            list: document.getElementById("contentList"),
            quiz: document.getElementById("quizSection")
        };
    }

    // الانتقال إلى منطقة المحتوى
    function showContent() {
        const elements = getElements();

        if (elements.section) {
            elements.section.hidden = false;
            elements.section.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }

        if (elements.quiz) {
            elements.quiz.hidden = true;
        }
    }

    // العودة إلى فهرس رياض الصالحين
    function openRiyadIndex() {

        const elements = getElements();
        const index = getIndex();

        if (!elements.section || !elements.title || !elements.list) {
            console.error("لم يتم العثور على عناصر عرض المحتوى.");
            return;
        }

        elements.title.textContent = "🌿 فهرس كتاب رياض الصالحين";

        if (index.length === 0) {
            elements.list.innerHTML = `
                <div class="riyad-info-note">
                    <h3>الفهرس غير متوفر</h3>
                    <p>تأكدي من تحميل ملف riyad-index.js.</p>
                </div>
            `;
            showContent();
            return;
        }

        elements.list.innerHTML = `
            <div class="riyad-intro">
                <h2>🌿 رياض الصالحين</h2>

                <p>
                    للإمام أبي زكريا يحيى بن شرف النووي
                    رحمه الله تعالى
                </p>

                <p>
                    موسوعة للأحاديث النبوية والآداب الإسلامية
                    والأخلاق والأعمال الصالحة.
                </p>

                <div class="riyad-total">
                    📚 عدد الأبواب: ${index.length}
                </div>
            </div>

            <div class="riyad-index-grid">

                ${index.map(function (chapter, position) {

                    return `
                        <button
                            class="riyad-chapter"
                            type="button"
                            data-riyad-id="${Number(chapter.id)}"
                        >

                            <span class="riyad-chapter-number">
                                ${Number(chapter.id)}
                            </span>

                            <span class="riyad-chapter-info">

                                <strong>
                                    ${escapeHTML(chapter.title)}
                                </strong>

                                <small>
                                    ${escapeHTML(chapter.description)}
                                </small>

                            </span>

                            <span class="riyad-arrow">‹</span>

                        </button>
                    `;

                }).join("")}

            </div>
        `;

        showContent();
    }

    // عرض الآيات القرآنية
    function renderVerses(verses) {

        if (!Array.isArray(verses) || verses.length === 0) {
            return "";
        }

        return `
            <section class="riyad-section">

                <h3>📖 الآيات القرآنية المتعلقة بالباب</h3>

                ${verses.map(function (verse) {

                    return `
                        <article class="riyad-verse">

                            <p class="riyad-verse-text">
                                ${safeText(verse.text)}
                            </p>

                            <small>
                                ${escapeHTML(verse.reference)}
                            </small>

                            <p>
                                ${safeText(verse.explanation)}
                            </p>

                        </article>
                    `;

                }).join("")}

            </section>
        `;
    }

    // عرض مفردات الحديث
    function renderVocabulary(vocabulary) {

        if (!Array.isArray(vocabulary) || vocabulary.length === 0) {
            return "";
        }

        return `
            <div class="riyad-subsection">

                <h4>📚 شرح المفردات</h4>

                <ul>
                    ${vocabulary.map(function (item) {
                        return `
                            <li>
                                <strong>${escapeHTML(item.word)}</strong>
                                :
                                ${escapeHTML(item.meaning)}
                            </li>
                        `;
                    }).join("")}
                </ul>

            </div>
        `;
    }

    // عرض فوائد الحديث
    function renderLessons(lessons) {

        if (!Array.isArray(lessons) || lessons.length === 0) {
            return "";
        }

        return `
            <div class="riyad-subsection">

                <h4>✨ فوائد ودروس الحديث</h4>

                <ul>
                    ${lessons.map(function (lesson) {
                        return `<li>${escapeHTML(lesson)}</li>`;
                    }).join("")}
                </ul>

            </div>
        `;
    }

    // عرض أسئلة المراجعة
    function renderQuestions(questions, hadithNumber) {

        if (!Array.isArray(questions) || questions.length === 0) {
            return "";
        }

        return `
            <div class="riyad-subsection riyad-questions">

                <h4>📝 اختبر معلوماتك</h4>

                ${questions.map(function (question, index) {

                    const options = Array.isArray(question.options)
                        ? question.options
                        : [];

                    const answerIndex = Number(question.answer);

                    return `
                        <article class="riyad-question">

                            <p>
                                <strong>
                                    السؤال ${index + 1}:
                                </strong>

                                ${escapeHTML(question.question)}
                            </p>

                            <ol>
                                ${options.map(function (option, optionIndex) {

                                    const isCorrect =
                                        optionIndex === answerIndex;

                                    return `
                                        <li class="${isCorrect ? "riyad-correct-answer" : ""}">
                                            ${escapeHTML(option)}

                                            ${isCorrect
                                                ? " ✓ الإجابة الصحيحة"
                                                : ""}
                                        </li>
                                    `;

                                }).join("")}
                            </ol>

                            <p class="riyad-question-explanation">
                                💡 ${escapeHTML(question.explanation)}
                            </p>

                        </article>
                    `;

                }).join("")}

            </div>
        `;
    }

    // عرض حديث واحد بجميع تفاصيله
    function renderHadith(hadith, position) {

        return `
            <article class="riyad-hadith">

                <div class="riyad-hadith-heading">

                    <span class="riyad-hadith-number">
                        الحديث ${position + 1}
                    </span>

                    <span class="riyad-hadith-grade">
                        ${escapeHTML(hadith.grade || "")}
                    </span>

                </div>

                <div class="riyad-hadith-narrator">

                    <strong>الراوي:</strong>

                    ${escapeHTML(hadith.narrator || "غير محدد")}

                </div>

                <blockquote class="riyad-hadith-text">

                    ${safeText(hadith.text)}

                </blockquote>

                <div class="riyad-hadith-source">

                    <p>
                        <strong>المصدر:</strong>
                        ${escapeHTML(hadith.source || "غير محدد")}
                    </p>

                    <p>
                        <strong>التخريج:</strong>
                        ${escapeHTML(hadith.reference || "غير محدد")}
                    </p>

                </div>

                ${hadith.explanation ? `
                    <div class="riyad-subsection">

                        <h4>📖 شرح الحديث</h4>

                        <p class="riyad-paragraph">
                            ${safeText(hadith.explanation)}
                        </p>

                    </div>
                ` : ""}

                ${renderVocabulary(hadith.vocabulary)}

                ${renderLessons(hadith.lessons)}

                ${renderQuestions(hadith.questions, hadith.number)}

            </article>
        `;
    }

    // عرض باب كامل
    function openChapter(id) {

        const index = getIndex();
        const data = getRiyadData();

        const chapter = index.find(function (item) {
            return Number(item.id) === Number(id);
        });

        if (!chapter) {
            console.error("الباب غير موجود في الفهرس:", id);
            return;
        }

        const chapterData = data.find(function (item) {
            return Number(item.id) === Number(id);
        });

        const elements = getElements();

        if (!elements.title || !elements.list) {
            console.error("عناصر المحتوى غير موجودة.");
            return;
        }

        elements.title.textContent = chapter.title;

        // إذا لم يتم تحميل بيانات الباب
        if (!chapterData) {

            elements.list.innerHTML = `
                <div class="riyad-chapter-details">

                    <h2>${escapeHTML(chapter.title)}</h2>

                    <p>${escapeHTML(chapter.description)}</p>

                    <div class="riyad-info-note">

                        <h3>⚠️ محتوى هذا الباب غير محمّل</h3>

                        <p>
                            لم نعثر على بيانات هذا الباب داخل
                            window.RIYAD_DATA.
                        </p>

                        <p>
                            تأكدي من وجود ملف الباب في index.html
                            ومن صحة اسمه وترتيبه.
                        </p>

                        <p>
                            رقم الباب المطلوب: ${Number(id)}
                        </p>

                    </div>

                    <button
                        type="button"
                        class="riyad-back-index"
                    >
                        العودة إلى الفهرس
                    </button>

                </div>
            `;

            showContent();
            return;
        }

        const hadiths = Array.isArray(chapterData.hadiths)
            ? chapterData.hadiths
            : [];

        elements.list.innerHTML = `

            <div class="riyad-chapter-details">

                <div class="riyad-chapter-icon">📖</div>

                <h2>${escapeHTML(chapterData.title || chapter.title)}</h2>

                <p class="riyad-chapter-description">
                    ${escapeHTML(chapter.description)}
                </p>

                ${chapterData.introduction ? `
                    <section class="riyad-section">

                        <h3>🌿 مقدمة الباب</h3>

                        <p class="riyad-paragraph">
                            ${safeText(chapterData.introduction)}
                        </p>

                    </section>
                ` : ""}

                ${renderVerses(chapterData.verses)}

                <section class="riyad-section">

                    <h3>📚 أحاديث الباب</h3>

                    <div class="riyad-total">
                        عدد الأحاديث في هذا الملف: ${hadiths.length}
                    </div>

                    ${hadiths.length > 0
                        ? hadiths.map(renderHadith).join("")
                        : `
                            <div class="riyad-info-note">
                                لم تتم إضافة الأحاديث إلى هذا الباب بعد.
                            </div>
                        `
                    }

                </section>

                ${chapterData.summary ? `
                    <section class="riyad-section">

                        <h3>🌸 خلاصة الباب</h3>

                        <p class="riyad-paragraph">
                            ${safeText(chapterData.summary)}
                        </p>

                    </section>
                ` : ""}

                ${Array.isArray(chapterData.references) &&
                    chapterData.references.length > 0 ? `

                    <section class="riyad-section">

                        <h3>📚 المصادر والمراجع</h3>

                        <ul>
                            ${chapterData.references.map(function (reference) {
                                return `<li>${escapeHTML(reference)}</li>`;
                            }).join("")}
                        </ul>

                    </section>

                ` : ""}

                <button
                    type="button"
                    class="riyad-back-index"
                >
                    ↩ العودة إلى فهرس رياض الصالحين
                </button>

            </div>
        `;

        showContent();
    }

    // التعامل مع الضغط على الأبواب والأزرار
    document.addEventListener("click", function (event) {

        const target = event.target;

        if (!(target instanceof Element)) {
            return;
        }

        // فتح قسم رياض الصالحين
        const category = target.closest(
            '.category[data-category="riyad"]'
        );

        if (category) {
            event.preventDefault();
            event.stopImmediatePropagation();
            openRiyadIndex();
            return;
        }

        // فتح باب محدد
        const chapter = target.closest("[data-riyad-id]");

        if (chapter) {
            event.preventDefault();
            event.stopImmediatePropagation();

            openChapter(chapter.dataset.riyadId);
            return;
        }

        // العودة إلى الفهرس
        const back = target.closest(".riyad-back-index");

        if (back) {
            event.preventDefault();
            event.stopImmediatePropagation();

            openRiyadIndex();
        }

    }, true);

    console.log("🌿 تم تحميل واجهة رياض الصالحين بنجاح.");

})();
