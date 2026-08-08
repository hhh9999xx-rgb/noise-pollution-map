document.addEventListener("DOMContentLoaded", () => {
    const sidebarContainer = "sidebar-container";
    const mainContainer = "main-container";

    // الأقسام الافتراضية للموقع
    let defaultSections = [
        { id: "sec-1", title: "مقدمة عن الضوضاء", content: `<h2 class="text-3xl font-black text-slate-900">ماذا تقدم لك المنصة؟</h2><p class="text-slate-700 mt-4 leading-relaxed">منصة قياس الضوضاء لمتابعة التلوث السمعي وعرض الخرائط التفاعلية لحظياً.</p>` },
        { id: "sec-2", title: "تأثير الضوضاء على الصحة", content: `<h2 class="text-3xl font-black text-slate-900">تأثير الضوضاء على الصحة</h2><p class="text-slate-700 mt-4 leading-relaxed">تسبب الضوضاء العالية اضطرابات النوم، وزيادة التوتر، وتؤثر على كفاءة الجهاز العصبي.</p>` },
        { id: "sec-3", title: "خريطة الرصد الحية", isMap: true }
    ];

    // استرجاع الأقسام من الذاكرة المحلية أو الاعتماد على الأقسام الافتراضية
    let sectionsData = JSON.parse(localStorage.getItem('site_sections')) || defaultSections;

    // دالة عرض المحتوى الرئيسي
    function renderContent(index) {
        const mainElement = document.getElementById(mainContainer);
        if (!mainElement) return;
        const section = sectionsData[index];

        if (section.isMap) {
            mainElement.innerHTML = `<div id="map-holder"></div>`;
            setTimeout(() => {
                if (typeof initNoiseMap === 'function') {
                    initNoiseMap("map-holder");
                }
            }, 50);
        } else {
            mainElement.innerHTML = `<section class="space-y-6 py-4">${section.content}</section>`;
        }
    }

    // دالة عرض القائمة الجانبية للتنقل
    function renderSidebar(activeIndex = 0) {
        const sidebarEl = document.getElementById(sidebarContainer);
        if (!sidebarEl) return;
        
        sidebarEl.innerHTML = `
            <div class="bg-slate-200/80 backdrop-blur-sm p-5 rounded-2xl shadow-inner border border-slate-300 space-y-4 sticky top-6">
                <h3 class="text-slate-800 font-bold text-base pb-2 border-b border-slate-300">
                    قائمة التنقل
                </h3>
                <ul class="space-y-2.5">
                    ${sectionsData.map((sec, idx) => `
                        <li data-index="${idx}" class="sidebar-item text-slate-700 text-sm py-2 px-3 rounded-lg cursor-pointer transition-colors ${idx === activeIndex ? 'bg-white font-semibold shadow-sm' : 'hover:bg-white/60'}">
                            ${sec.title}
                        </li>
                    `).join('')}
                </ul>
            </div>
        `;

        // ربط أحداث النقر على عناصر القائمة الجانبية
        document.querySelectorAll(".sidebar-item").forEach(item => {
            item.addEventListener("click", (e) => {
                const idx = parseInt(e.currentTarget.getAttribute("data-index"));
                renderSidebar(idx);
                renderContent(idx);
            });
        });
    }

    // التشغيل الأولي للموقع
    renderSidebar(0);
    renderContent(0);
});