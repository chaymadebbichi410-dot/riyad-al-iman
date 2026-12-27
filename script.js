
/* ==========================================
   🌙 رياض الإيمان
   الملف الرئيسي للتطبيق - نسخة مطوّرة
========================================== */

"use strict";

/* ==========================================
   قاعدة المعلومات
========================================== */

const DATA = window.RELIGIOUS_DATA || {};

/* ==========================================
   عناصر الصفحة
========================================== */

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

const contentSection = document.getElementById("contentSection");
const contentTitle = document.getElementById("contentTitle");
const contentList = document.getElementById("contentList");
const backBtn = document.getElementById("backBtn");

const quizSection = document.getElementById("quizSection");
const quizProgress = document.getElementById("quizProgress");
const quizScore = document.getElementById("quizScore");
const quizQuestion = document.getElementById("quizQuestion");
const quizOptions = document.getElementById("quizOptions");
const quizFeedback = document.getElementById("quizFeedback");
const nextQuestionBtn = document.getElementById("nextQuestionBtn");
const restartQuizBtn = document.getElementById("restartQuizBtn");

const favoritesList = document.getElementById("favoritesList");
const themeBtn = document.getElementById("themeBtn");

/* ==========================================
   أسماء الأقسام
========================================== */

const CATEGORY_NAMES = {
    quran: "القرآن الكريم",
    hadith: "الأحاديث النبوية",
    aqeedah: "العقيدة الإسلامية",
    prophets: "قصص الأنبياء",
    seerah: "السيرة النبوية",
    companions: "الصحابة والصحابيات",
    worship: "العبادات والفقه",
    sunan: "السنن النبوية",
    adhkar: "الأذكار والأدعية",
    manners: "الأخلاق والآداب",
    namesOfAllah: "أسماء الله الحسنى",
    history: "التاريخ الإسلامي",
    riyad: "رياض الصالحين",
    tajweed: "أحكام التجويد",
    islamicLessons: "دروس إسلامية عامة"
};

/* ==========================================
   أدوات مساعدة
========================================== */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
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

function getCategoryItems(category) {
    return Array.isArray(DATA[category]) ? DATA[category] : [];
}

function getLessons(item) {
    return Array.isArray(item.lessons) ? item.lessons : [];
}

function showSection(section) {
    if (section) {
        section.hidden = false;
    }
}

function hideSection(section) {
    if (section) {
        section.hidden = true;
    }
}

function hideAllContent() {
    hideSection(contentSection);
    hideSection(quizSection);
}

function scrollToSection(section) {
    if (section) {
        section.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}

function showMessage(message) {
    alert(message);
}

/* ==========================================
   المفضلة
========================================== */

const FAVORITES_KEY = "riyadAlImanFavorites";

function getFavorites() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(FAVORITES_KEY) || "[]"
        );

        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        console.error("خطأ في قراءة المفضلة:", error);
        return [];
    }
}

function saveFavorites(favorites) {
    try {
        localStorage.setItem(
            FAVORITES_KEY,
            JSON.stringify(favorites)
        );
    } catch (error) {
        console.error("تعذر حفظ المفضلة:", error);
        showMessage("تعذر حفظ المفضلة في هذا المتصفح.");
    }
}

function favoriteId(category, index) {
    return category + "-" + index;
}

function isFavorite(category, index) {
    return getFavorites().includes(
        favoriteId(category, index)
    );
}

function toggleFavorite(category, index) {
    const id = favoriteId(category, index);

    let favorites = getFavorites();

    if (favorites.includes(id)) {
        favorites = favorites.filter(item => item !== id);
    } else {
        favorites.push(id);
    }

    saveFavorites(favorites);
    displayFavorites();

    const buttons = document.querySelectorAll(
        `[data-favorite-category="${category}"][data-favorite-index="${index}"]`
    );

    buttons.forEach(button => {
        const active = favorites.includes(id);

        button.classList.toggle("active", active);

        button.textContent = button.classList.contains("remove-favorite")
            ? "إزالة من المفضلة"
            : active
                ? "♥"
                : "♡";

        button.setAttribute(
            "aria-label",
            active ? "إزالة من المفضلة" : "إضافة إلى المفضلة"
        );
    });
}

/* ==========================================
   عرض تفاصيل الموضوع
========================================== */

function openDetails(category, index) {
    const items = getCategoryItems(category);
    const item = items[index];

    if (!item) {
        showMessage("لم يتم العثور على الموضوع.");
        return;
    }

    hideSection(quizSection);
    showSection(contentSection);

    if (contentTitle) {
        contentTitle.textContent = item.title || "تفاصيل الموضوع";
    }

    const lessons = getLessons(item);
    const active = isFavorite(category, index);

    const html = `
        <article class="detail-card">

            <h2>${escapeHTML(item.title || "")}</h2>

            ${item.summary ? `
                <p class="detail-summary">
                    ${escapeHTML(item.summary)}
                </p>
            ` : ""}

            ${item.text || item.story ? `
                <div class="detail-text">
                    ${escapeHTML(item.text || item.story).replace(/\n/g, "<br>")}
                </div>
            ` : ""}

            ${item.explanation ? `
                <div class="detail-explanation">
                    <h3>الشرح والتفسير</h3>
                    <p>
                        ${escapeHTML(item.explanation).replace(/\n/g, "<br>")}
                    </p>
                </div>
            ` : ""}

            ${item.narrator ? `
                <p class="detail-info">
                    <strong>الراوي:</strong>
                    ${escapeHTML(item.narrator)}
                </p>
            ` : ""}

            ${item.grade ? `
                <p class="detail-info">
                    <strong>درجة الحديث:</strong>
                    ${escapeHTML(item.grade)}
                </p>
            ` : ""}

            ${item.source ? `
                <p class="detail-source">
                    <strong>المصدر:</strong>
                    ${escapeHTML(item.source)}
                </p>
            ` : ""}

            ${lessons.length ? `
                <div class="detail-lessons">
                    <h3>الفوائد والعبر</h3>
                    <ul>
                        ${lessons.map(lesson => `
                            <li>${escapeHTML(lesson)}</li>
                        `).join("")}
                    </ul>
                </div>
            ` : ""}

            <button
                class="favorite-button ${active ? "active" : ""}"
                data-favorite-category="${escapeHTML(category)}"
                data-favorite-index="${index}"
                aria-label="${active ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}"
            >
                ${active ? "♥ إزالة من المفضلة" : "♡ إضافة إلى المفضلة"}
            </button>

        </article>
    `;

    if (contentList) {
        contentList.innerHTML = html;
    }

    scrollToSection(contentSection);
}

/* ==========================================
   عرض بطاقات القسم
========================================== */

function openCategory(category) {
    const items = getCategoryItems(category);

    if (!items.length) {
        showMessage("لا توجد معلومات في هذا القسم حالياً.");
        return;
    }

    hideSection(quizSection);
    showSection(contentSection);

    if (contentTitle) {
        contentTitle.textContent =
            CATEGORY_NAMES[category] || category;
    }

    if (!contentList) return;

    contentList.innerHTML = items.map((item, index) => {
        const active = isFavorite(category, index);

        return `
            <article class="content-card">

                <div class="content-card-heading">
                    <h3>${escapeHTML(item.title || "موضوع جديد")}</h3>

                    <button
                        class="favorite-button ${active ? "active" : ""}"
                        data-favorite-category="${escapeHTML(category)}"
                        data-favorite-index="${index}"
                        aria-label="${active ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}"
                    >
                        ${active ? "♥" : "♡"}
                    </button>
                </div>

                <p>${escapeHTML(item.summary || "")}</p>

                <button
                    class="read-button"
                    data-open-category="${escapeHTML(category)}"
                    data-open-index="${index}"
                >
                    اقرأ المزيد ←
                </button>

            </article>
        `;
    }).join("");

    scrollToSection(contentSection);
}

/* ==========================================
   البحث في الموسوعة
========================================== */

function searchAll(query) {
    const value = String(query || "").trim().toLowerCase();

    if (!value) {
        showMessage("اكتب كلمة للبحث أولاً.");
        return;
    }

    const results = [];

    Object.keys(CATEGORY_NAMES).forEach(category => {
        getCategoryItems(category).forEach((item, index) => {
            const searchable = [
                item.title || "",
                item.summary || "",
                item.text || "",
                item.story || "",
                item.explanation || "",
                item.source || "",
                item.narrator || "",
                item.grade || "",
                ...getLessons(item)
            ].join(" ").toLowerCase();

            if (searchable.includes(value)) {
                results.push({
                    category,
                    index,
                    item
                });
            }
        });
    });

    hideSection(quizSection);
    showSection(contentSection);

    if (contentTitle) {
        contentTitle.textContent = "نتائج البحث عن: " + query;
    }

    if (!contentList) return;

    if (!results.length) {
        contentList.innerHTML = `
            <div class="empty-message">
                <h3>لم نجد نتائج</h3>
                <p>جرّب كلمة أخرى أو اكتب كلمة مختلفة.</p>
            </div>
        `;

        scrollToSection(contentSection);
        return;
    }

    contentList.innerHTML = results.map(result => {
        const category = result.category;
        const index = result.index;
        const item = result.item;
        const active = isFavorite(category, index);

        return `
            <article class="content-card">

                <small>${escapeHTML(CATEGORY_NAMES[category])}</small>

                <div class="content-card-heading">
                    <h3>${escapeHTML(item.title || "")}</h3>

                    <button
                        class="favorite-button ${active ? "active" : ""}"
                        data-favorite-category="${escapeHTML(category)}"
                        data-favorite-index="${index}"
                    >
                        ${active ? "♥" : "♡"}
                    </button>
                </div>

                <p>${escapeHTML(item.summary || "")}</p>

                <button
                    class="read-button"
                    data-open-category="${escapeHTML(category)}"
                    data-open-index="${index}"
                >
                    اقرأ المزيد ←
                </button>

            </article>
        `;
    }).join("");

    scrollToSection(contentSection);
}

/* ==========================================
   المفضلة في الصفحة الرئيسية
========================================== */

function displayFavorites() {
    if (!favoritesList) return;

    const favorites = getFavorites();
    const items = [];

    favorites.forEach(id => {
        const separator = id.lastIndexOf("-");
        const category = id.substring(0, separator);
        const index = Number(id.substring(separator + 1));

        const item = getCategoryItems(category)[index];

        if (item) {
            items.push({
                category,
                index,
                item
            });
        }
    });

    if (!items.length) {
        favoritesList.innerHTML = `
            <p class="empty-message">
                لم تضف أي موضوع إلى المفضلة بعد.
            </p>
        `;

        return;
    }

    favoritesList.innerHTML = items.map(entry => `
        <article class="content-card">

            <small>
                ${escapeHTML(CATEGORY_NAMES[entry.category] || "")}
            </small>

            <h3>${escapeHTML(entry.item.title || "")}</h3>

            <p>${escapeHTML(entry.item.summary || "")}</p>

            <button
                class="read-button"
                data-open-category="${escapeHTML(entry.category)}"
                data-open-index="${entry.index}"
            >
                اقرأ المزيد
            </button>

            <button
                class="remove-favorite"
                data-favorite-category="${escapeHTML(entry.category)}"
                data-favorite-index="${entry.index}"
            >
                إزالة من المفضلة
            </button>

        </article>
    `).join("");
}

/* ==========================================
   الدروس التعليمية
========================================== */

const EDUCATIONAL_TOPICS = {

    wudu: {
        title: "تعلم الوضوء",
        summary: "خطوات الوضوء بصورة مبسطة.",
        text: `
الوضوء طهارة يتجهز بها المسلم للصلاة.

من خطوات الوضوء:

1. النية.
2. غسل الكفين.
3. المضمضة والاستنشاق.
4. غسل الوجه.
5. غسل اليدين إلى المرفقين.
6. مسح الرأس.
7. غسل الرجلين إلى الكعبين.

هذه خلاصة تعليمية، وتفاصيل صفة الوضوء تُراجع في مصدر فقهي موثوق.
        `,
        source: "سورة المائدة، الآية 6."
    },

    prayer: {
        title: "تعلم الصلاة",
        summary: "مراحل الصلاة الأساسية.",
        text: `
الصلاة خمس مرات في اليوم والليلة.

عدد ركعات الفرائض:

الفجر: ركعتان.
الظهر: أربع ركعات.
العصر: أربع ركعات.
المغرب: ثلاث ركعات.
العشاء: أربع ركعات.

ومن أعمال الصلاة:

التكبير، والقيام، والقراءة، والركوع، والسجود، والتشهد، والسلام.

ينبغي تعلم شروط الصلاة وأركانها بالتفصيل من معلم موثوق.
        `,
        source: "القرآن الكريم والسنة النبوية."
    },

    hajj: {
        title: "تعلم مناسك الحج",
        summary: "التعرف على أهم أعمال الحج.",
        text: `
الحج ركن من أركان الإسلام، وهو واجب على المستطيع.

من أعمال الحج:

الإحرام.
الوقوف بعرفة.
طواف الإفاضة.
السعي.
رمي الجمار.
المبيت بمزدلفة ومنى وفق أحكام النسك.

تختلف بعض التفاصيل بحسب نوع الحج، لذلك يُرجع إلى دليل مناسك موثوق.
        `,
        source: "القرآن الكريم والسنة النبوية."
    },

    tajweed: {
        title: "تعلم التجويد",
        summary: "التعرف على أحكام النون الساكنة والتنوين.",
        text: `
أحكام النون الساكنة والتنوين أربعة:

1. الإظهار.
2. الإدغام.
3. الإقلاب.
4. الإخفاء.

الإظهار: حروفه ء، هـ، ع، ح، غ، خ.

الإدغام: حروفه يرملون.

الإقلاب: حرفه الباء.

الإخفاء: خمسة عشر حرفاً.

يُستحسن التطبيق مع معلم متقن لسماع النطق الصحيح.
        `,
        source: "كتب التجويد المعتمدة."
    }
};

function openEducationalTopic(topic) {
    const item = EDUCATIONAL_TOPICS[topic];

    if (!item) {
        showMessage("هذا الدرس غير متوفر حالياً.");
        return;
    }

    hideSection(quizSection);
    showSection(contentSection);

    if (contentTitle) {
        contentTitle.textContent = item.title;
    }

    if (contentList) {
        contentList.innerHTML = `
            <article class="detail-card">

                <h2>${escapeHTML(item.title)}</h2>

                <p class="detail-summary">
                    ${escapeHTML(item.summary)}
                </p>

                <div class="detail-text">
                    ${escapeHTML(item.text).replace(/\n/g, "<br>")}
                </div>

                <p class="detail-source">
                    <strong>المصدر:</strong>
                    ${escapeHTML(item.source)}
                </p>

            </article>
        `;
    }

    scrollToSection(contentSection);
}

/* ==========================================
   المسابقة الدينية المطوّرة
========================================== */

/*
   ملاحظة:
   الأسئلة مقسمة إلى ثلاثة مستويات.
   لكل إجابة تفسير ومصدر أو مرجع.
   الأسئلة التعليمية ليست بديلاً عن دراسة المصادر.
*/

const QUIZ_QUESTIONS = {

    easy: [
        {
            question: "كم عدد أركان الإسلام؟",
            options: ["ثلاثة", "خمسة", "ستة", "سبعة"],
            answer: 1,
            explanation: "أركان الإسلام خمسة، وهي الشهادتان والصلاة والزكاة والصوم والحج.",
            source: "حديث بني الإسلام على خمس، رواه البخاري ومسلم."
        },
        {
            question: "ما أول سورة في ترتيب المصحف؟",
            options: ["البقرة", "الإخلاص", "الفاتحة", "الناس"],
            answer: 2,
            explanation: "سورة الفاتحة هي أول سورة في ترتيب المصحف الشريف.",
            source: "المصحف الشريف."
        },
        {
            question: "كم عدد الصلوات المفروضة في اليوم والليلة؟",
            options: ["ثلاث", "أربع", "خمس", "ست"],
            answer: 2,
            explanation: "الصلوات المفروضة خمس: الفجر والظهر والعصر والمغرب والعشاء.",
            source: "حديث فرض الصلوات، رواه البخاري ومسلم."
        },
        {
            question: "في أي شهر يصوم المسلمون؟",
            options: ["شعبان", "رمضان", "شوال", "محرم"],
            answer: 1,
            explanation: "فرض الله صيام شهر رمضان على المسلمين.",
            source: "سورة البقرة، الآية 183."
        },
        {
            question: "من أول الأنبياء؟",
            options: [
                "نوح عليه السلام",
                "آدم عليه السلام",
                "إبراهيم عليه السلام",
                "موسى عليه السلام"
            ],
            answer: 1,
            explanation: "آدم عليه السلام هو أول البشر وأول الأنبياء.",
            source: "القرآن الكريم، سورة البقرة."
        },
        {
            question: "ما قبلة المسلمين في الصلاة؟",
            options: [
                "المسجد النبوي",
                "الكعبة المشرفة",
                "المسجد الأقصى",
                "جبل عرفات"
            ],
            answer: 1,
            explanation: "يتوجه المسلمون في صلاتهم إلى الكعبة المشرفة.",
            source: "سورة البقرة، الآية 144."
        },
        {
            question: "ما الكتاب الذي أنزله الله على النبي محمد ﷺ؟",
            options: [
                "التوراة",
                "الإنجيل",
                "الزبور",
                "القرآن الكريم"
            ],
            answer: 3,
            explanation: "أنزل الله القرآن الكريم على نبيه محمد ﷺ.",
            source: "سورة الفرقان، الآية 1."
        },
        {
            question: "كم عدد أركان الإيمان؟",
            options: ["أربعة", "خمسة", "ستة", "سبعة"],
            answer: 2,
            explanation: "أركان الإيمان ستة، كما وردت في حديث جبريل.",
            source: "حديث جبريل، رواه مسلم."
        }
    ],

    medium: [
        {
            question: "من النبي الذي التقمه الحوت؟",
            options: [
                "يونس عليه السلام",
                "يوسف عليه السلام",
                "هود عليه السلام",
                "صالح عليه السلام"
            ],
            answer: 0,
            explanation: "يونس عليه السلام التقمه الحوت، فدعا الله فاستجاب له.",
            source: "سورة الأنبياء، الآيات 87-88."
        },
        {
            question: "من النبي الذي صنع السفينة بأمر الله؟",
            options: [
                "إبراهيم عليه السلام",
                "نوح عليه السلام",
                "موسى عليه السلام",
                "عيسى عليه السلام"
            ],
            answer: 1,
            explanation: "أوحى الله إلى نوح عليه السلام أن يصنع السفينة.",
            source: "سورة هود، الآيات 37-38."
        },
        {
            question: "من النبي الذي أُلقي في الجب وهو صغير؟",
            options: [
                "يوسف عليه السلام",
                "إسماعيل عليه السلام",
                "إسحاق عليه السلام",
                "يحيى عليه السلام"
            ],
            answer: 0,
            explanation: "ألقى إخوة يوسف عليه السلام في الجب، ثم مرت به قافلة.",
            source: "سورة يوسف، الآيات 10-19."
        },
        {
            question: "من أول زوجات النبي محمد ﷺ؟",
            options: [
                "عائشة رضي الله عنها",
                "حفصة رضي الله عنها",
                "خديجة رضي الله عنها",
                "زينب رضي الله عنها"
            ],
            answer: 2,
            explanation: "خديجة بنت خويلد رضي الله عنها هي أول زوجات النبي ﷺ.",
            source: "كتب السيرة النبوية الصحيحة."
        },
        {
            question: "ما اسم الغار الذي نزل فيه الوحي أول مرة؟",
            options: [
                "غار ثور",
                "غار حراء",
                "غار أحد",
                "غار بدر"
            ],
            answer: 1,
            explanation: "كان النبي ﷺ يتعبد في غار حراء عندما جاءه جبريل عليه السلام بالوحي.",
            source: "حديث بدء الوحي، رواه البخاري."
        },
        {
            question: "ما اسم أم النبي عيسى عليه السلام؟",
            options: [
                "آسية",
                "مريم",
                "هاجر",
                "سارة"
            ],
            answer: 1,
            explanation: "مريم عليها السلام هي أم عيسى عليه السلام.",
            source: "سورة آل عمران وسورة مريم."
        },
        {
            question: "كم سنة لبث نوح عليه السلام في قومه يدعوهم؟",
            options: [
                "500 سنة",
                "700 سنة",
                "950 سنة",
                "1000 سنة"
            ],
            answer: 2,
            explanation: "ذكر القرآن أن نوحاً عليه السلام لبث في قومه ألف سنة إلا خمسين عاماً.",
            source: "سورة العنكبوت، الآية 14."
        },
        {
            question: "ما السورة التي وردت فيها قصة يوسف عليه السلام بصورة متتابعة؟",
            options: [
                "سورة مريم",
                "سورة يوسف",
                "سورة طه",
                "سورة القصص"
            ],
            answer: 1,
            explanation: "سورة يوسف تعرض أحداث قصته عليه السلام.",
            source: "سورة يوسف."
        }
    ],

    hard: [
        {
            question: "ما أول ما نزل من القرآن الكريم؟",
            options: [
                "سورة الفاتحة كاملة",
                "أول خمس آيات من سورة العلق",
                "آية الكرسي",
                "سورة الإخلاص"
            ],
            answer: 1,
            explanation: "أول ما نزل من القرآن هو صدر سورة العلق: اقرأ باسم ربك الذي خلق.",
            source: "سورة العلق، الآيات 1-5، وحديث بدء الوحي في صحيح البخاري."
        },
        {
            question: "في أي سورة وردت البسملة مرتين؟",
            options: [
                "سورة النمل",
                "سورة التوبة",
                "سورة الرحمن",
                "سورة الكهف"
            ],
            answer: 0,
            explanation: "وردت البسملة في بداية سورة النمل، ووردت أيضاً في رسالة سليمان عليه السلام.",
            source: "سورة النمل، الآية 30."
        },
        {
            question: "ما رقم آية الكرسي؟",
            options: [
                "آية 100 من سورة البقرة",
                "آية 255 من سورة البقرة",
                "آية 286 من سورة البقرة",
                "آية 10 من سورة آل عمران"
            ],
            answer: 1,
            explanation: "آية الكرسي هي الآية رقم 255 من سورة البقرة.",
            source: "سورة البقرة، الآية 255."
        },
        {
            question: "من النبي الذي قال: رب السجن أحب إلي مما يدعونني إليه؟",
            options: [
                "موسى عليه السلام",
                "يوسف عليه السلام",
                "إبراهيم عليه السلام",
                "نوح عليه السلام"
            ],
            answer: 1,
            explanation: "قال يوسف عليه السلام هذه الكلمات عندما دعته النسوة إلى ما لا يرضي الله.",
            source: "سورة يوسف، الآية 33."
        },
        {
            question: "في أي سورة ورد ذكر أصحاب الكهف؟",
            options: [
                "سورة الإسراء",
                "سورة الكهف",
                "سورة الأنبياء",
                "سورة القصص"
            ],
            answer: 1,
            explanation: "تبدأ قصة أصحاب الكهف في سورة الكهف.",
            source: "سورة الكهف، الآيات 9-26."
        },
        {
            question: "ما اسم الوادي الذي نودي فيه موسى عليه السلام؟",
            options: [
                "الوادي المقدس طوى",
                "وادي بدر",
                "وادي مكة",
                "وادي النمل"
            ],
            answer: 0,
            explanation: "ذكر القرآن أن الله نادى موسى عليه السلام من جانب الوادي الأيمن في البقعة المباركة.",
            source: "سورة طه، الآية 12، وسورة القصص، الآية 30."
        },
        {
            question: "ما اسم السورة التي تبدأ بقوله تعالى: تبارك الذي بيده الملك؟",
            options: [
                "سورة الواقعة",
                "سورة الملك",
                "سورة القلم",
                "سورة الحديد"
            ],
            answer: 1,
            explanation: "هذه بداية سورة الملك.",
            source: "سورة الملك، الآية 1."
        },
        {
            question: "ما اسم الملك الذي ورد في قصة سليمان عليه السلام مع سبأ؟",
            options: [
                "طالوت",
                "النمرود",
                "ملكة سبأ",
                "فرعون"
            ],
            answer: 2,
            explanation: "تحدث القرآن عن ملكة سبأ في قصة سليمان عليه السلام، ولم يذكر اسمها الشخصي في الآيات.",
            source: "سورة النمل، الآيات 20-44."
        }
    ]
};

/* ==========================================
   متغيرات المسابقة
========================================== */

let quizQuestions = [];
let currentQuestion = 0;
let quizPoints = 0;
let questionAnswered = false;
let currentQuizLevel = "easy";

const QUIZ_LEVELS = {
    easy: {
        name: "المستوى السهل",
        icon: "🌱",
        description: "أسئلة أساسية ومعلومات دينية عامة."
    },
    medium: {
        name: "المستوى المتوسط",
        icon: "📘",
        description: "أسئلة عن الأنبياء والسيرة والعبادات."
    },
    hard: {
        name: "المستوى الصعب",
        icon: "🏆",
        description: "أسئلة تحتاج إلى تركيز ومعرفة أوسع."
    }
};

/* ==========================================
   إنشاء اختيار المستويات تلقائياً
========================================== */

function createQuizLevelPicker() {
    if (!quizSection) return;

    let picker = document.getElementById("quizLevelPicker");

    if (picker) return;

    picker = document.createElement("div");
    picker.id = "quizLevelPicker";
    picker.className = "quiz-level-picker";

    picker.innerHTML = `
        <div class="quiz-level-heading">
            <h2>🌙 اختر مستوى المسابقة</h2>
            <p>اختبر معلوماتك الدينية وتعلم معلومة جديدة مع كل سؤال.</p>
        </div>

        <div class="quiz-level-buttons">

            <button class="quiz-level-button" data-quiz-level="easy">
                <span>🌱</span>
                <strong>سهل</strong>
                <small>للمبتدئين</small>
            </button>

            <button class="quiz-level-button" data-quiz-level="medium">
                <span>📘</span>
                <strong>متوسط</strong>
                <small>لمن يريد التحدي</small>
            </button>

            <button class="quiz-level-button" data-quiz-level="hard">
                <span>🏆</span>
                <strong>صعب</strong>
                <small>للمتقدمين</small>
            </button>

        </div>
    `;

    quizSection.prepend(picker);
}

/* ==========================================
   إظهار اختيار المستوى
========================================== */

function showQuizLevelPicker() {
    if (!quizSection) return;

    createQuizLevelPicker();

    const picker = document.getElementById("quizLevelPicker");

    if (picker) {
        picker.hidden = false;
    }

    if (quizProgress) {
        quizProgress.textContent = "اختر مستوى المسابقة";
    }

    if (quizScore) {
        quizScore.textContent = "النتيجة: 0";
    }

    if (quizQuestion) {
        quizQuestion.textContent = "استعد لاختبار معلوماتك الدينية 🌙";
    }

    if (quizOptions) {
        quizOptions.innerHTML = "";
    }

    if (quizFeedback) {
        quizFeedback.textContent = "";
    }

    if (nextQuestionBtn) {
        nextQuestionBtn.hidden = true;
    }

    if (restartQuizBtn) {
        restartQuizBtn.hidden = true;
    }
}

/* ==========================================
   خلط الأسئلة
========================================== */

function shuffleArray(array) {
    const copy = [...array];

    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [copy[i], copy[j]] = [copy[j], copy[i]];
    }

    return copy;
}

/* ==========================================
   بدء المسابقة
========================================== */

function startQuiz(level) {
    if (!quizSection) {
        showMessage("لم يتم العثور على قسم المسابقة في الصفحة.");
        return;
    }

    /* إذا لم يقع اختيار مستوى، نظهر قائمة المستويات */

    if (!level) {
        hideSection(contentSection);
        showSection(quizSection);
        showQuizLevelPicker();
        scrollToSection(quizSection);
        return;
    }

    if (!QUIZ_LEVELS[level] || !Array.isArray(QUIZ_QUESTIONS[level])) {
        showMessage("هذا المستوى غير متوفر.");
        return;
    }

    currentQuizLevel = level;

    quizQuestions = shuffleArray(QUIZ_QUESTIONS[level]);

    currentQuestion = 0;
    quizPoints = 0;
    questionAnswered = false;

    hideSection(contentSection);
    showSection(quizSection);

    const picker = document.getElementById("quizLevelPicker");

    if (picker) {
        picker.hidden = true;
    }

    if (restartQuizBtn) {
        restartQuizBtn.hidden = true;
    }

    if (nextQuestionBtn) {
        nextQuestionBtn.hidden = true;
    }

    displayQuestion();

    scrollToSection(quizSection);
}

/* ==========================================
   عرض السؤال
========================================== */

function displayQuestion() {
    if (!quizQuestions.length) return;

    const question = quizQuestions[currentQuestion];

    questionAnswered = false;

    if (quizProgress) {
        quizProgress.textContent =
            `${QUIZ_LEVELS[currentQuizLevel].icon} ${QUIZ_LEVELS[currentQuizLevel].name} - السؤال ${currentQuestion + 1} من ${quizQuestions.length}`;
    }

    if (quizScore) {
        quizScore.textContent = `النتيجة: ${quizPoints}`;
    }

    if (quizQuestion) {
        quizQuestion.textContent = question.question;
    }

    if (quizFeedback) {
        quizFeedback.innerHTML = "";
    }

    if (quizOptions) {
        quizOptions.innerHTML = question.options.map((option, index) => `
            <button
                class="quiz-option"
                data-answer-index="${index}"
            >
                ${escapeHTML(option)}
            </button>
        `).join("");
    }

    if (nextQuestionBtn) {
        nextQuestionBtn.hidden = true;
    }
}

/* ==========================================
   الإجابة عن السؤال
========================================== */

function answerQuestion(index) {
    if (questionAnswered) return;

    const question = quizQuestions[currentQuestion];

    if (!question) return;

    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= question.options.length
    ) {
        return;
    }

    questionAnswered = true;

    const correct = index === question.answer;

    if (correct) {
        quizPoints++;
    }

    if (quizOptions) {
        const buttons = quizOptions.querySelectorAll(".quiz-option");

        buttons.forEach((button, buttonIndex) => {
            button.disabled = true;

            if (buttonIndex === question.answer) {
                button.classList.add("correct");
            } else if (buttonIndex === index) {
                button.classList.add("incorrect");
            }
        });
    }

    if (quizFeedback) {
        quizFeedback.innerHTML = `
            <div class="quiz-explanation ${correct ? "correct-feedback" : "incorrect-feedback"}">

                <h3>
                    ${correct ? "🌟 إجابة صحيحة! أحسنت" : "📚 حاول مرة أخرى في السؤال القادم"}
                </h3>

                <p>
                    ${escapeHTML(question.explanation)}
                </p>

                ${question.source ? `
                    <p class="quiz-source">
                        <strong>📖 المصدر:</strong>
                        ${escapeHTML(question.source)}
                    </p>
                ` : ""}

            </div>
        `;
    }

    if (quizScore) {
        quizScore.textContent = `النتيجة: ${quizPoints}`;
    }

    if (nextQuestionBtn) {
        nextQuestionBtn.hidden = false;

        nextQuestionBtn.textContent =
            currentQuestion === quizQuestions.length - 1
                ? "عرض النتيجة النهائية 🏆"
                : "السؤال التالي ←";
    }
}

/* ==========================================
   الانتقال إلى السؤال التالي
========================================== */

function nextQuizQuestion() {
    if (!questionAnswered) return;

    if (currentQuestion < quizQuestions.length - 1) {
        currentQuestion++;
        displayQuestion();
    } else {
        showQuizResult();
    }
}

/* ==========================================
   النتيجة النهائية
========================================== */

function showQuizResult() {
    const total = quizQuestions.length;

    const percentage = total
        ? Math.round((quizPoints / total) * 100)
        : 0;

    let resultIcon = "📘";

    if (percentage === 100) {
        resultIcon = "🏆";
    } else if (percentage >= 70) {
        resultIcon = "🌟";
    } else if (percentage >= 40) {
        resultIcon = "🌱";
    }

    if (quizQuestion) {
        quizQuestion.textContent = "انتهت المسابقة! 🌙";
    }

    if (quizOptions) {
        quizOptions.innerHTML = `
            <div class="quiz-result">

                <div class="quiz-result-icon">${resultIcon}</div>

                <h2>نتيجتك النهائية</h2>

                <p class="quiz-result-score">
                    ${quizPoints} من ${total}
                </p>

                <p class="quiz-result-percentage">
                    ${percentage}%
                </p>

                <p class="quiz-result-message">
                    ${getQuizMessage(percentage)}
                </p>

                <p class="quiz-result-level">
                    المستوى: ${escapeHTML(QUIZ_LEVELS[currentQuizLevel].name)}
                </p>

            </div>
        `;
    }

    if (quizProgress) {
        quizProgress.textContent = "اكتملت المسابقة";
    }

    if (quizScore) {
        quizScore.textContent = `النتيجة: ${quizPoints} من ${total}`;
    }

    if (quizFeedback) {
        quizFeedback.textContent =
            "واصل التعلم والمراجعة، فالعلم النافع خير كبير.";
    }

    if (nextQuestionBtn) {
        nextQuestionBtn.hidden = true;
    }

    if (restartQuizBtn) {
        restartQuizBtn.hidden = false;
        restartQuizBtn.textContent = "إعادة المسابقة 🔄";
    }

    createChangeLevelButton();
}

/* ==========================================
   زر تغيير المستوى
========================================== */

function createChangeLevelButton() {
    if (!quizSection) return;

    let button = document.getElementById("changeQuizLevelBtn");

    if (!button) {
        button = document.createElement("button");
        button.id = "changeQuizLevelBtn";
        button.className = "change-quiz-level-button";
        button.textContent = "اختيار مستوى آخر";

        if (restartQuizBtn) {
            restartQuizBtn.insertAdjacentElement("afterend", button);
        } else {
            quizSection.appendChild(button);
        }

        button.addEventListener("click", () => {
            button.hidden = true;
            showQuizLevelPicker();
            scrollToSection(quizSection);
        });
    }

    button.hidden = false;
}

/* ==========================================
   رسالة النتيجة
========================================== */

function getQuizMessage(percentage) {
    if (percentage === 100) {
        return "ممتاز! أجبت عن جميع الأسئلة بشكل صحيح. بارك الله في علمك.";
    }

    if (percentage >= 70) {
        return "أحسنت! لديك معلومات جيدة، واصل التعلم والمراجعة.";
    }

    if (percentage >= 40) {
        return "نتيجة طيبة! راجع التفسيرات والمصادر وستتحسن بإذن الله.";
    }

    return "لا بأس! كل محاولة فرصة جديدة للتعلم. اقرأ التفسيرات وحاول مرة أخرى.";
}

/* ==========================================
   الوضع الليلي والنهاري
========================================== */

const THEME_KEY = "riyadAlImanTheme";

function applyTheme(theme) {
    const dark = theme === "dark";

    document.body.classList.toggle("dark-mode", dark);

    if (themeBtn) {
        themeBtn.textContent = dark ? "☀️" : "🌙";

        themeBtn.setAttribute(
            "aria-label",
            dark ? "الوضع النهاري" : "الوضع الليلي"
        );

        themeBtn.title = dark
            ? "تفعيل الوضع النهاري"
            : "تفعيل الوضع الليلي";
    }
}

function toggleTheme() {
    const isDark =
        document.body.classList.contains("dark-mode");

    const newTheme = isDark ? "light" : "dark";

    try {
        localStorage.setItem(THEME_KEY, newTheme);
    } catch (error) {
        console.error("تعذر حفظ إعداد المظهر:", error);
    }

    applyTheme(newTheme);
}

function loadTheme() {
    let savedTheme = "light";

    try {
        savedTheme = localStorage.getItem(THEME_KEY) || "light";
    } catch (error) {
        console.error("تعذر قراءة إعداد المظهر:", error);
    }

    applyTheme(savedTheme);
}

/* ==========================================
   ربط أزرار الأقسام
========================================== */

document.querySelectorAll(".category[data-category]").forEach(button => {

    button.addEventListener("click", () => {

        const category = button.dataset.category;

        if (category === "quiz") {
            startQuiz();
            return;
        }

        openCategory(category);

    });

});

/* ==========================================
   ربط أزرار الدروس التعليمية
========================================== */

document.querySelectorAll(".education-btn[data-topic]").forEach(button => {

    button.addEventListener("click", () => {
        openEducationalTopic(button.dataset.topic);
    });

});

/* ==========================================
   رابط المسابقة في القائمة العلوية
========================================== */

document.querySelectorAll('a[href="#quiz"]').forEach(link => {

    link.addEventListener("click", event => {

        event.preventDefault();

        startQuiz();

    });

});

/* ==========================================
   البحث
========================================== */

if (searchBtn) {

    searchBtn.addEventListener("click", () => {
        searchAll(searchInput ? searchInput.value : "");
    });

}

if (searchInput) {

    searchInput.addEventListener("keydown", event => {

        if (event.key === "Enter") {
            searchAll(searchInput.value);
        }

    });

}

/* ==========================================
   زر الرجوع
========================================== */

if (backBtn) {

    backBtn.addEventListener("click", () => {

        hideAllContent();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

}

/* ==========================================
   زر الوضع الليلي
========================================== */

if (themeBtn) {
    themeBtn.addEventListener("click", toggleTheme);
}

/* ==========================================
   أزرار المسابقة
========================================== */

if (nextQuestionBtn) {
    nextQuestionBtn.addEventListener("click", nextQuizQuestion);
}

if (restartQuizBtn) {
    restartQuizBtn.addEventListener("click", () => {
        startQuiz(currentQuizLevel);
    });
}

/* ==========================================
   التعامل مع الأزرار التي تظهر لاحقاً
========================================== */

document.addEventListener("click", event => {

    const target = event.target;

    if (!(target instanceof Element)) return;

    /* اختيار مستوى المسابقة */

    const levelButton = target.closest("[data-quiz-level]");

    if (levelButton) {
        const level = levelButton.dataset.quizLevel;
        startQuiz(level);
        return;
    }

    /* المفضلة */

    const favoriteButton = target.closest(
        "[data-favorite-category]"
    );

    if (favoriteButton) {

        const category =
            favoriteButton.dataset.favoriteCategory;

        const index =
            Number(favoriteButton.dataset.favoriteIndex);

        if (Number.isInteger(index) && index >= 0) {
            toggleFavorite(category, index);
        }

        return;
    }

    /* فتح التفاصيل */

    const openButton = target.closest(
        "[data-open-category]"
    );

    if (openButton) {

        const category =
            openButton.dataset.openCategory;

        const index =
            Number(openButton.dataset.openIndex);

        if (Number.isInteger(index) && index >= 0) {
            openDetails(category, index);
        }

        return;
    }

    /* الإجابة عن أسئلة المسابقة */

    const answerButton = target.closest(
        "[data-answer-index]"
    );

    if (answerButton) {

        const index =
            Number(answerButton.dataset.answerIndex);

        answerQuestion(index);
    }

});

/* ==========================================
   تهيئة التطبيق
========================================== */

function initializeApp() {

    loadTheme();

    displayFavorites();

    hideSection(contentSection);
    hideSection(quizSection);

    createQuizLevelPicker();

    if (!window.RELIGIOUS_DATA) {

        console.error(
            "لم يتم العثور على RELIGIOUS_DATA. تأكد من ربط data.js قبل script.js."
        );

        showMessage(
            "هناك مشكلة في تحميل المعلومات. تأكد من وجود ملف data.js."
        );

        return;
    }

    console.log("🌙 رياض الإيمان جاهز للعمل.");
    console.log("📚 المسابقة تحتوي على ثلاثة مستويات.");
}

/* ==========================================
   تشغيل التطبيق
========================================== */

initializeApp();
