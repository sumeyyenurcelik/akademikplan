// --- YARDIMCI FONKSİYON: Zaman Çakışıyor mu? ---
// Örneğin: 09:00-12:00 ile 11:00-13:00 çakışır mı? -> EVET
function isTimeOverlap(start1, end1, start2, end2) {
    return (start1 < end2 && start2 < end1);
}

// --- ANA FONKSİYON: Çakışmaları Bul ---
function findConflicts(sections, enrollments) {
    let conflicts = [];

    console.log("🔍 Çakışma kontrolü başlatılıyor...");

    // 1. ODA ve HOCA ÇAKIŞMALARI (Programın kendisindeki hatalar)
    // Her bir dersi diğer tüm derslerle karşılaştırıyoruz
    for (let i = 0; i < sections.length; i++) {
        for (let j = i + 1; j < sections.length; j++) {
            const s1 = sections[i];
            const s2 = sections[j];

            // Eğer aynı gün değilse çakışma olamaz, geç
            if (s1.day !== s2.day) continue;

            // Zaman çakışıyor mu?
            if (isTimeOverlap(s1.start, s1.end, s2.start, s2.end)) {
                
                // KONTROL A: Aynı Oda mı?
                if (s1.room === s2.room) {
                    conflicts.push({
                        type: "ROOM",
                        message: `⚠️ ODA ÇAKIŞMASI: ${s1.room} odasında hem '${s1.courseId}' hem de '${s2.courseId}' dersi var! (${s1.day} ${s1.start})`
                    });
                }

                // KONTROL B: Aynı Hoca mı?
                if (s1.instructor === s2.instructor) {
                    conflicts.push({
                        type: "INSTRUCTOR",
                        message: `👨‍🏫 HOCA ÇAKIŞMASI: ${s1.instructor} hocasının aynı saatte iki dersi var: '${s1.courseId}' ve '${s2.courseId}'`
                    });
                }
            }
        }
    }

    // 2. ÖĞRENCİ ÇAKIŞMALARI (En kritik kısım)
    // Öğrencilerin aldığı dersleri listeliyoruz
    // studentCourses = { "2023001": [SectionA, SectionB], ... }
    const studentCourses = {};

    enrollments.forEach(enrollment => {
        const studentId = enrollment.studentId;
        const section = sections.find(s => s.id === enrollment.sectionId);

        if (section) {
            if (!studentCourses[studentId]) {
                studentCourses[studentId] = [];
            }
            // Bu öğrencinin listesine bu dersi ekle
            // Ayrıca 'isRetake' bilgisini de taşıyalım, uyarıda kullanırız
            studentCourses[studentId].push({ ...section, isRetake: enrollment.isRetake });
        }
    });

    // Her öğrencinin kendi derslerini kontrol et
    for (const [studentId, courses] of Object.entries(studentCourses)) {
        for (let i = 0; i < courses.length; i++) {
            for (let j = i + 1; j < courses.length; j++) {
                const c1 = courses[i];
                const c2 = courses[j];

                // Aynı gün ve çakışan saat var mı?
                if (c1.day === c2.day && isTimeOverlap(c1.start, c1.end, c2.start, c2.end)) {
                    
                    // Eğer derslerden biri alttan alınan ders ise bu önemli bir uyarıdır!
                    if (c1.isRetake || c2.isRetake) {
                        conflicts.push({
                            type: "STUDENT_CRITICAL",
                            message: `🎓 KRİTİK ÇAKIŞMA: Öğrenci ${studentId}, alttan aldığı dersle çakışma yaşıyor! (${c1.courseId} vs ${c2.courseId})`
                        });
                    } else {
                        conflicts.push({
                            type: "STUDENT",
                            message: `🎓 ÖĞRENCİ ÇAKIŞMASI: Öğrenci ${studentId} aynı saatte iki derste olmalı. (${c1.courseId} vs ${c2.courseId})`
                        });
                    }
                }
            }
        }
    }

    console.log(`✅ Kontrol bitti. Toplam ${conflicts.length} çakışma bulundu.`);
    return conflicts;
}

// Bu fonksiyonu dışarıya açıyoruz ki app.js kullanabilsin
module.exports = findConflicts;