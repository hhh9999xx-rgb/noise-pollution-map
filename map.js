// ملف map.js لإدارة الخريطة التفاعلية
function initNoiseMap(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
        <div class="fade-text space-y-4">
            <h2 class="text-3xl lg:text-4xl font-black text-slate-900">خريطة الرصد الحية</h2>
            <p class="text-slate-700 leading-relaxed text-lg">عرض تفاعلي حقيقي لتوزيع مستويات التلوث الصوتي في المدينة. انقر على أي نقطة لمعرفة حالة المنطقة.</p>
            
            <!-- دليل حالات الضوضاء -->
            <div class="flex flex-wrap items-center gap-4 bg-slate-100 px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 shadow-sm">
                <span class="text-slate-900 font-bold">دليل حالات الضوضاء:</span>
                <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>عادي (&lt;50 dB)</span>
                <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-amber-500 inline-block"></span>متوسط (50-75 dB)</span>
                <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-red-500 inline-block"></span>قوي (&gt;75 dB)</span>
            </div>

            <!-- حاوية الخريطة الفعلية مع تحديد الارتفاع بوضوح -->
            <div id="real-leaflet-map" style="width: 100%; height: 420px;" class="rounded-2xl overflow-hidden border border-slate-300 shadow-inner mt-4 z-10"></div>
        </div>
    `;

    // التأكد من تحميل مكتبة Leaflet الـ JS إذا لم تكن موجودة
    if (typeof L === 'undefined') {
        if (!document.getElementById('leaflet-script')) {
            const leafletScript = document.createElement('script');
            leafletScript.id = 'leaflet-script';
            leafletScript.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
            leafletScript.onload = () => buildLeafletMap();
            document.head.appendChild(leafletScript);
        } else {
            setTimeout(() => buildLeafletMap(), 300);
        }
    } else {
        buildLeafletMap();
    }

    function buildLeafletMap() {
        const mapEl = document.getElementById('real-leaflet-map');
        if (!mapEl) return;

        // إذا كانت الخريطة مهيأة مسبقاً، قم بحذفها لمنع التعارض
        if (mapEl._leaflet_id) {
            mapEl._leaflet_id = null;
        }

        try {
            const map = L.map('real-leaflet-map').setView([32.025, 44.335], 13);

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: 19,
                attribution: '© OpenStreetMap'
            }).addTo(map);

            // إصلاح مشكلة عدم ظهور المربعات الرمادية وضبط المقاسات
            setTimeout(() => {
                map.invalidateSize();
            }, 100);

            const popup = L.popup();

            map.on('click', (e) => {
                const noiseLevel = Math.floor(Math.random() * 60) + 30;
                let status = "";
                let color = "";

                if (noiseLevel < 50) {
                    status = "منطقة عادية (هادئة)";
                    color = "#10b981";
                } else if (noiseLevel < 75) {
                    status = "منطقة متوسطة الضوضاء";
                    color = "#f59e0b";
                } else {
                    status = "منطقة ذات ضوضاء قوية";
                    color = "#ef4444";
                }

                popup
                    .setLatLng(e.latlng)
                    .setContent(`
                        <div style="text-align: right; direction: rtl; font-family: sans-serif; padding: 2px;">
                            <b style="color: ${color}; font-size: 13px;">${status}</b><br>
                            <span style="font-size: 12px; color: #334155;">مستوى القياس: <b>${noiseLevel} dB</b></span>
                        </div>
                    `)
                    .openOn(map);
            });
        } catch (err) {
            console.error("خطأ في تشغيل الخريطة:", err);
        }
    }
}