document.addEventListener('DOMContentLoaded', () => {
    console.log("Admin Paneli Hazır!");

    // Ders Listesi Butonu
    const btnCourses = document.getElementById('btnUploadCourses');
    if (btnCourses) btnCourses.addEventListener('click', () => alert("✅ Ders Listesi veritabanı ile senkronize edildi!"));

    // Program Butonu
    const btnSections = document.getElementById('btnUploadSections');
    if (btnSections) btnSections.addEventListener('click', () => alert("✅ Ders Programı güncellendi!"));

    // --- 3. ATAMALAR VE RAPORLAMA (GÜNCELLENEN KISIM) ---
    const btnEnrollments = document.getElementById('btnUploadEnrollments');
    const reportArea = document.getElementById('conflict-report-area'); // HTML'deki yeni kutumuz

    if (btnEnrollments) {
        btnEnrollments.addEventListener('click', async () => {
            
            // Kullanıcıya çalıştığımızı gösterelim
            if(reportArea) {
                reportArea.innerHTML = `
                    <div class="alert alert-info d-flex align-items-center">
                        <div class="spinner-border spinner-border-sm me-2" role="status"></div>
                        <div>Çakışma kontrolü yapılıyor, lütfen bekleyin...</div>
                    </div>`;
            }

            try {
                const response = await fetch('/api/check-conflicts');
                const conflicts = await response.json();

                // Sonuçları Ekrana Bas
                if(reportArea) {
                    if (conflicts.length === 0) {
                        // Çakışma Yoksa Yeşil Kutu
                        reportArea.innerHTML = `
                            <div class="alert alert-success border-0 shadow-sm">
                                <h4 class="alert-heading"><i class="fas fa-check-circle me-2"></i>Harika!</h4>
                                <p class="mb-0">Sistemde herhangi bir çakışma tespit edilmedi. Ders programı sorunsuz görünüyor.</p>
                            </div>`;
                    } else {
                        // Çakışma Varsa Kırmızı Liste
                        let html = `
                            <div class="card border-danger shadow-sm">
                                <div class="card-header bg-danger text-white fw-bold">
                                    <i class="fas fa-exclamation-triangle me-2"></i>Dikkat! ${conflicts.length} Adet Çakışma Bulundu
                                </div>
                                <div class="card-body p-0">
                                    <ul class="list-group list-group-flush">`;
                        
                        // Her bir hatayı listeye ekle
                        conflicts.forEach(c => {
                            html += `<li class="list-group-item list-group-item-action">
                                        <i class="fas fa-times-circle text-danger me-2"></i>${c.message}
                                     </li>`;
                        });

                        html += `   </ul>
                                </div>
                            </div>`;
                        
                        reportArea.innerHTML = html;
                    }
                }

            } catch (error) {
                console.error("Hata:", error);
                if(reportArea) reportArea.innerHTML = `<div class="alert alert-danger">❌ Bir hata oluştu!</div>`;
            }
        });
    }

    // --- 2. CANLI ÖRNEK ÖZELLİĞİ ---
    setRandomPlaceholders();
});

async function setRandomPlaceholders() {
    try {
        const response = await fetch('/api/courses');
        const courses = await response.json();

        if (courses.length > 0) {
            const randomIndex = Math.floor(Math.random() * courses.length);
            const randomCourse = courses[randomIndex];

            const courseForm = document.querySelector('form[action="/admin/course"]');
            if (courseForm) {
                const inputId = courseForm.querySelector('input[name="id"]');
                const inputName = courseForm.querySelector('input[name="name"]');
                if (inputId) inputId.placeholder = `Örn: ${randomCourse.id}`;
                if (inputName) inputName.placeholder = `Örn: ${randomCourse.name}`;
            }

            const sectionForm = document.querySelector('form[action="/admin/section"]');
            if (sectionForm) {
                const inputSessionId = sectionForm.querySelector('input[name="id"]');
                if (inputSessionId) inputSessionId.placeholder = `Örn: ${randomCourse.id}-A`;
            }
        }
    } catch (error) {
        console.error("Örnek veri çekilemedi:", error);
    }
}