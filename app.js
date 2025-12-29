const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const port = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// --- VERİLERİ YÜKLÜYORUZ ---
let courses = [], sections = [], enrollments = [], classrooms = [], users = [];

const loadData = () => {
    try {
        delete require.cache[require.resolve('./src/data/courses.json')];
        delete require.cache[require.resolve('./src/data/sections.json')];
        delete require.cache[require.resolve('./src/data/enrollments.json')];
        delete require.cache[require.resolve('./src/data/classrooms.json')];
        delete require.cache[require.resolve('./src/data/users.json')];

        courses = require('./src/data/courses.json');
        sections = require('./src/data/sections.json');
        enrollments = require('./src/data/enrollments.json');
        classrooms = require('./src/data/classrooms.json');
        users = require('./src/data/users.json');
    } catch (error) {
        console.error("Veri okuma hatası:", error.message);
    }
};
loadData();

const saveData = (fileName, data) => {
    try {
        const filePath = path.join(__dirname, 'src', 'data', fileName);
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    } catch (err) { console.error(err); }
};

// --- YÖNLENDİRMELER ---
app.get('/auth/login', (req, res) => res.redirect('/login.html'));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

// --- ÖĞRENCİ API ---
app.get('/api/student/schedule/:studentId', (req, res) => {
    loadData(); 
    const studentId = req.params.studentId;
    const myEnrollments = enrollments.filter(e => e.studentId === studentId);
    
    const mySchedule = myEnrollments.map(enrollment => {
        const section = sections.find(s => s.id === enrollment.sectionId);
        if (!section) return null;
        const course = courses.find(c => c.id === section.courseId);
        return {
            sectionId: section.id, // Şube değişimi için lazım
            courseCode: course ? course.id : 'Bilinmiyor',
            courseName: course ? course.name : 'Bilinmiyor',
            day: section.day,
            start: section.start,
            end: section.end,
            room: section.room,
            instructor: section.instructor,
            isRetake: enrollment.isRetake 
        };
    }).filter(item => item !== null); 

    res.json(mySchedule);
});

// --- YENİ EKLENEN: ÖĞRENCİ ŞUBE DEĞİŞTİRME API'Sİ ---
app.post('/api/update-student-section', (req, res) => {
    const { studentId, oldSectionId, newSectionId } = req.body;

    // 1. Öğrencinin o ders kaydını bul
    const enrollmentIndex = enrollments.findIndex(e => e.studentId === studentId && e.sectionId === oldSectionId);

    if (enrollmentIndex !== -1) {
        // 2. Şubeyi değiştir
        enrollments[enrollmentIndex].sectionId = newSectionId;
        
        // 3. Dosyaya kaydet
        saveData('enrollments.json', enrollments);
        
        res.json({ success: true, message: "Şube başarıyla değiştirildi!" });
    } else {
        res.status(400).json({ success: false, message: "Kayıt bulunamadı!" });
    }
});

// --- GİRİŞ ---
app.post('/auth/login', (req, res) => {
    loadData(); 
    const username = req.body.username || req.body.email;
    const password = req.body.password;
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        if(user.role === 'admin') res.redirect('/admin.html');
        else res.redirect(`/student.html?id=${user.studentId}`);
    } else {
        res.send('<script>alert("Giriş Başarısız!"); window.location.href="/login.html";</script>');
    }
});

app.post('/api/login', (req, res) => { });

// --- ADMIN ---
app.post('/admin/course', (req, res) => {
    const { id, name } = req.body;
    courses.push({ id, name });
    saveData('courses.json', courses);
    res.send('<script>alert("✅ Ders Eklendi!"); window.location.href="/admin.html";</script>');
});

app.post('/admin/section', (req, res) => {
    const { id, courseId, day, start, end, room } = req.body;
    sections.push({ id, courseId, day, start, end, room, instructor: "Atanmadı", capacity: 30 });
    saveData('sections.json', sections);
    res.send('<script>alert("✅ Oturum Eklendi!"); window.location.href="/admin.html";</script>');
});

const findConflicts = require('./src/utils/conflictChecker');
app.get('/api/check-conflicts', (req, res) => {
    loadData();
    res.json(findConflicts(sections, enrollments));
});

// --- STANDART VERİ API'LERİ ---
app.get('/api/courses', (req, res) => res.json(courses));
app.get('/api/sections', (req, res) => res.json(sections));
app.get('/api/enrollments', (req, res) => res.json(enrollments));
app.get('/api/classrooms', (req, res) => res.json(classrooms));

app.listen(port, () => {
    console.log(`✅ Sunucu Hazır: http://localhost:${port}`);
});