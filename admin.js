document.addEventListener("DOMContentLoaded", () => {
    // بيانات الأدمن الافتراضية أو المسترجعة من الذاكرة
    let adminCredentials = JSON.parse(localStorage.getItem('admin_credentials')) || {
        username: "admin",
        password: "securepassword123"
    };

    let defaultSections = [
        { id: "sec-1", title: "مقدمة عن الضوضاء", content: `<h2 class="text-3xl font-black text-slate-900">ماذا تقدم لك المنصة؟</h2><p class="text-slate-700 mt-4 leading-relaxed">منصة قياس الضوضاء لمتابعة التلوث السمعي وعرض الخرائط التفاعلية لحظياً.</p>` },
        { id: "sec-2", title: "تأثير الضوضاء على الصحة", content: `<h2 class="text-3xl font-black text-slate-900">تأثير الضوضاء على الصحة</h2><p class="text-slate-700 mt-4 leading-relaxed">تسبب الضوضاء العالية اضطرابات النوم، وزيادة التوتر، وتؤثر على كفاءة الجهاز العصبي.</p>` },
        { id: "sec-3", title: "خريطة الرصد الحية", isMap: true }
    ];

    let sectionsData = JSON.parse(localStorage.getItem('site_sections')) || defaultSections;

    // حقن زر دخول الأدمن في القائمة الجانبية تلقائياً بعد تحميلها
    const checkSidebarAndInject = setInterval(() => {
        const sidebarHeader = document.querySelector("#sidebar-container h3");
        if (sidebarHeader && !document.getElementById("admin-login-trigger")) {
            sidebarHeader.innerHTML = `
                قائمة التنقل
                <button id="admin-login-trigger" class="text-[11px] text-slate-400 hover:text-slate-800 transition px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300" title="دخول الأدمن">🔒</button>
            `;

            document.getElementById("admin-login-trigger").addEventListener("click", () => {
                if (sessionStorage.getItem('isAdminAuthenticated') === 'true') {
                    openAdminPanel();
                } else {
                    showLoginModal();
                }
            });
        }
    }, 200);

    function showLoginModal() {
        let loginModal = document.getElementById("login-modal");
        if (loginModal) loginModal.remove();

        loginModal = document.createElement("div");
        loginModal.id = "login-modal";
        loginModal.className = "fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm";
        loginModal.innerHTML = `
            <div class="bg-white rounded-2xl p-6 w-full max-w-sm space-y-4 shadow-2xl direction-rtl text-right">
                <h3 class="text-lg font-bold text-slate-900 border-b pb-2">تسجيل دخول المشرف</h3>
                <div class="space-y-3">
                    <div>
                        <label class="block text-xs font-bold text-slate-600 mb-1">اسم المستخدم:</label>
                        <input type="text" id="admin-user" class="w-full p-2.5 border rounded-xl text-sm outline-none" autocomplete="off">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-600 mb-1">كلمة المرور:</label>
                        <input type="password" id="admin-pass" class="w-full p-2.5 border rounded-xl text-sm outline-none">
                    </div>
                </div>
                <div class="flex gap-2 pt-2">
                    <button id="submit-login" class="flex-1 bg-slate-900 text-white py-2.5 rounded-xl text-sm font-bold hover:bg-slate-800 transition">دخول</button>
                    <button id="cancel-login" class="flex-1 bg-slate-200 text-slate-700 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-300 transition">إلغاء</button>
                </div>
            </div>
        `;
        document.body.appendChild(loginModal);

        document.getElementById("cancel-login").addEventListener("click", () => loginModal.remove());

        document.getElementById("submit-login").addEventListener("click", () => {
            const userInput = document.getElementById("admin-user").value.trim();
            const passInput = document.getElementById("admin-pass").value.trim();

            if (userInput === adminCredentials.username && passInput === adminCredentials.password) {
                sessionStorage.setItem('isAdminAuthenticated', 'true');
                loginModal.remove();
                openAdminPanel();
            } else {
                alert("خطأ في اسم المستخدم أو كلمة المرور!");
            }
        });
    }

    function openAdminPanel() {
        let modal = document.getElementById("admin-modal");
        if (modal) modal.remove();

        modal = document.createElement("div");
        modal.id = "admin-modal";
        modal.className = "fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm";
        modal.innerHTML = `
            <div class="bg-white rounded-2xl p-6 w-full max-w-lg space-y-4 shadow-2xl direction-rtl text-right max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center border-b pb-2">
                    <h3 class="text-xl font-bold text-slate-900">لوحة تحكم الأدمن</h3>
                    <button id="logout-admin" class="text-xs bg-red-100 text-red-600 px-2.5 py-1 rounded-lg font-bold hover:bg-red-200">تسجيل خروج</button>
                </div>
                
                <!-- إدارة الأقسام الحالية -->
                <div class="space-y-3 p-2 border rounded-xl bg-slate-50">
                    <h4 class="font-bold text-xs text-slate-600">الأقسام الحالية:</h4>
                    <div id="admin-sections-list" class="space-y-2 max-h-32 overflow-y-auto"></div>
                </div>

                <!-- إضافة قسم جديد -->
                <div class="border-t pt-3 space-y-2">
                    <h4 class="font-bold text-xs text-slate-600">إضافة قسم جديد:</h4>
                    <input type="text" id="new-sec-title" placeholder="عنوان القسم الجديد" class="w-full p-2.5 border rounded-xl text-sm outline-none">
                    <textarea id="new-sec-content" placeholder="محتوى القسم (نصوص أو HTML مع دعم الصور عبر الروابط)" class="w-full p-2.5 border rounded-xl text-sm h-20 outline-none"></textarea>
                    <button id="add-sec-btn" class="w-full bg-emerald-600 text-white py-2.5 rounded-xl text-sm font-bold hover:bg-emerald-700 transition">إضافة القسم للموقع</button>
                </div>

                <!-- تغيير كلمة المرور -->
                <div class="border-t pt-3 space-y-2">
                    <h4 class="font-bold text-xs text-slate-600">تغيير كلمة المرور:</h4>
                    <input type="password" id="new-admin-pass" placeholder="كلمة المرور الجديدة" class="w-full p-2.5 border rounded-xl text-sm outline-none">
                    <button id="change-pass-btn" class="w-full bg-amber-600 text-white py-2.5 rounded-xl text-sm font-bold hover:bg-amber-700 transition">حفظ كلمة المرور الجديدة</button>
                </div>

                <button id="close-admin-btn" class="w-full bg-slate-200 text-slate-800 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-300 transition mt-2">إغلاق لوحة التحكم</button>
            </div>
        `;
        document.body.appendChild(modal);

        document.getElementById("close-admin-btn").addEventListener("click", () => modal.remove());
        
        document.getElementById("logout-admin").addEventListener("click", () => {
            sessionStorage.removeItem('isAdminAuthenticated');
            modal.remove();
            alert("تم تسجيل الخروج بنجاح.");
        });

        document.getElementById("change-pass-btn").addEventListener("click", () => {
            const newPass = document.getElementById("new-admin-pass").value.trim();
            if (newPass.length >= 6) {
                adminCredentials.password = newPass;
                localStorage.setItem('admin_credentials', JSON.stringify(adminCredentials));
                alert("تم تحديث كلمة المرور بنجاح!");
                document.getElementById("new-admin-pass").value = "";
            } else {
                alert("الرجاء إدخال كلمة مرور جديدة تتكون من 6 أحرف أو أرقام على الأقل.");
            }
        });

        document.getElementById("add-sec-btn").addEventListener("click", () => {
            const titleInput = document.getElementById("new-sec-title").value.trim();
            const contentInput = document.getElementById("new-sec-content").value.trim();
            
            if (titleInput && contentInput) {
                const safeTitle = titleInput.replace(/</g, "&lt;").replace(/>/g, "&gt;");
                sectionsData.push({ id: "sec-" + Date.now(), title: safeTitle, content: contentInput, isMap: false });
                localStorage.setItem('site_sections', JSON.stringify(sectionsData));
                alert("تمت إضافة القسم بنجاح!");
                modal.remove();
                location.reload(); // إعادة تحميل الصفحة لتحديث القائمة
            } else {
                alert("الرجاء إدخال العنوان والمحتوى!");
            }
        });

        const listEl = document.getElementById("admin-sections-list");
        listEl.innerHTML = sectionsData.map((sec, idx) => `
            <div class="flex justify-between items-center bg-white p-2 rounded border text-sm shadow-sm">
                <span class="font-medium text-slate-800">${sec.title}</span>
                <div class="space-x-1 space-x-reverse">
                    ${idx > 0 ? `<button onclick="moveSection(${idx}, -1)" class="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 rounded text-xs transition">⬆️</button>` : ''}
                    ${idx < sectionsData.length - 1 ? `<button onclick="moveSection(${idx}, 1)" class="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 rounded text-xs transition">⬇️</button>` : ''}
                    ${!sec.isMap ? `<button onclick="deleteSection(${idx})" class="px-2 py-0.5 bg-red-500 hover:bg-red-600 text-white rounded text-xs transition">حذف</button>` : '<span class="text-[10px] text-slate-400 px-2">أساسي</span>'}
                </div>
            </div>
        `).join('');
    }

    window.deleteSection = function(index) {
        if (confirm("هل أنت متأكد من حذف هذا القسم؟")) {
            sectionsData.splice(index, 1);
            localStorage.setItem('site_sections', JSON.stringify(sectionsData));
            location.reload();
        }
    }

    window.moveSection = function(index, direction) {
        const target = index + direction;
        if (target >= 0 && target < sectionsData.length) {
            const temp = sectionsData[index];
            sectionsData[index] = sectionsData[target];
            sectionsData[target] = temp;
            localStorage.setItem('site_sections', JSON.stringify(sectionsData));
            location.reload();
        }
    }
});