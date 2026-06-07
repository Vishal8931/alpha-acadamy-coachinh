require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const xss = require('xss');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

// Data and Upload paths configuration
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');
const SUBSCRIBERS_FILE = path.join(DATA_DIR, 'subscribers.json');
const UPDATES_FILE = path.join(DATA_DIR, 'updates.json');
const MATERIALS_FILE = path.join(DATA_DIR, 'materials.json');
const WHATS_NEW_FILE = path.join(DATA_DIR, 'whats_new.json');
const CONFIG_FILE = path.join(DATA_DIR, 'config.json');
const COURSES_FILE = path.join(DATA_DIR, 'courses.json');
const TESTIMONIALS_FILE = path.join(DATA_DIR, 'testimonials.json');
const FAQS_FILE = path.join(DATA_DIR, 'faqs.json');
const FEATURES_FILE = path.join(DATA_DIR, 'features.json');
const QUESTIONS_FILE = path.join(DATA_DIR, 'questions.json');
const ANSWERS_FILE = path.join(DATA_DIR, 'answers.json');


// Initialize data storage folder and files on startup
const initStorage = () => {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(UPLOADS_DIR)) {
        fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    if (!fs.existsSync(INQUIRIES_FILE)) {
        fs.writeFileSync(INQUIRIES_FILE, JSON.stringify([], null, 2));
    }
    if (!fs.existsSync(SUBSCRIBERS_FILE)) {
        fs.writeFileSync(SUBSCRIBERS_FILE, JSON.stringify([], null, 2));
    }
    if (!fs.existsSync(UPDATES_FILE)) {
        fs.writeFileSync(UPDATES_FILE, JSON.stringify([], null, 2));
    }
    if (!fs.existsSync(MATERIALS_FILE)) {
        fs.writeFileSync(MATERIALS_FILE, JSON.stringify([], null, 2));
    }
    if (!fs.existsSync(WHATS_NEW_FILE)) {
        fs.writeFileSync(WHATS_NEW_FILE, JSON.stringify([], null, 2));
    }
    if (!fs.existsSync(QUESTIONS_FILE)) {
        fs.writeFileSync(QUESTIONS_FILE, JSON.stringify([], null, 2));
    }
    if (!fs.existsSync(ANSWERS_FILE)) {
        fs.writeFileSync(ANSWERS_FILE, JSON.stringify([], null, 2));
    }
    
    // Default dynamic configurations
    let config = {
        brandName: "ALPHA",
        brandAccent: "ACADEMY",
        heroTitle: "Ignite Your Learning. Shape Your Destiny.",
        heroSubtitle: "At Alpha Academy, we combine expert mentorship, customized study programs, and advanced testing methodologies to prepare students for school boards and competitive exams like JEE, NEET, and Olympiads.",
        statStudents: "5000",
        statRate: "98",
        statFaculty: "15",
        themePalette: "indigo",
        heroBgPath: "/assets/hero-bg.png",
        logoPath: "/assets/logo.png",
        contactAddress: "Alpha Heights, Sector 12, Academic Ring Road, New Delhi, Pin 110001",
        contactPhone: "+91 98765 43210, +91 11 2345 6789",
        contactEmail: "admissions@alphaacademy.edu, info@alphaacademy.edu",
        contactLat: "28.6139",
        contactLng: "77.2090",
        featuresTitle: "Designed for Ultimate Academic Success",
        featuresSubtitle: "We don't just teach syllabus content; we cultivate core conceptual comprehension and long-term problem-solving stamina.",
        testimonialsTitle: "Hear From Our Academic Achievers",
        testimonialsSubtitle: "Real results from dedication and systematic coaching. Explore reviews from our parents and pupils."
    };

    if (fs.existsSync(CONFIG_FILE)) {
        try {
            const existingConfig = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
            config = { ...config, ...existingConfig };
        } catch (e) {
            console.error("Error reading config on initialization:", e);
        }
    }
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));

    // Default features
    if (!fs.existsSync(FEATURES_FILE)) {
        const defaultFeatures = [
            {
                id: "feat_1",
                title: "Distinguished Faculty",
                description: "Learn from veteran educators, PhD holders, and IIT/NEET alumni who understand precise examiner expectations.",
                icon: "bx-group",
                glow: "cyan-glow",
                bullets: ["Small batch size limitations", "Personalized focus modules"]
            },
            {
                id: "feat_2",
                title: "Deep analytics & Testing",
                description: "Weekly computer-based test simulator tracking individual speed, accuracy, and topic weaknesses.",
                icon: "bx-line-chart",
                glow: "blue-glow",
                bullets: ["Personalized performance reports", "Predictive JEE/NEET rank scorecards"]
            },
            {
                id: "feat_3",
                title: "Tailored Dynamic Modules",
                description: "Proprietary textbook and workbook series compiled by curriculum designers, adapted to current patterns.",
                icon: "bx-book-open",
                glow: "green-glow",
                bullets: ["Structured homework programs", "Comprehensive formula sheets"]
            },
            {
                id: "feat_4",
                title: "24/7 Instant Doubt Engine",
                description: "Stuck on a tricky homework problem late at night? Snap a photo and submit it to our dedicated online doubt forum.",
                icon: "bx-message-rounded-dots",
                glow: "purple-glow",
                bullets: ["Under 15-minute video solutions", "Peer learning communities"]
            }
        ];
        fs.writeFileSync(FEATURES_FILE, JSON.stringify(defaultFeatures, null, 2));
    }

    // Default testimonials
    if (!fs.existsSync(TESTIMONIALS_FILE)) {
        const defaultTestimonials = [
            {
                id: "test_1",
                name: "Priya Sharma",
                role: "IIT Delhi, CSE (AIR 342)",
                rating: 5,
                review: "Alpha Academy completely structured my JEE study cycle. The dynamic testing reports pin-pointed precisely where I was losing accuracy. The teachers were available for doubt resolution, even at 10 PM!",
                avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
            },
            {
                id: "test_2",
                name: "Aman Gupta",
                role: "Score: 98.4% CBSE Boards",
                rating: 5,
                review: "The teachers break down complicated physics equations into easy graphics. I was averaging 80% in mathematics, but with Alpha's continuous Mock examinations, I ended up getting 99 in boards.",
                avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80"
            },
            {
                id: "test_3",
                name: "Dr. Rohan Verma",
                role: "AIIMS New Delhi (AIR 84)",
                rating: 5,
                review: "The systematic module for NEET Biology made retention highly intuitive. Alpha Academy teaches key naming shortcuts and visual tricks that saved me immense minutes during the actual exam pressure.",
                avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80"
            }
        ];
        fs.writeFileSync(TESTIMONIALS_FILE, JSON.stringify(defaultTestimonials, null, 2));
    }

    // Default FAQs
    if (!fs.existsSync(FAQS_FILE)) {
        const defaultFaqs = [
            {
                id: "faq_1",
                question: "Does the Academy provide online as well as offline modules?",
                answer: "Yes, we operate high-tech smart classrooms at our physical facility, as well as live streaming and class recording modules online. You can choose either path during student registration or even opt for our hybrid format."
            },
            {
                id: "faq_2",
                question: "How frequently are mock tests conducted?",
                answer: "We conduct chapter-wise unit assessments every fortnight and comprehensive CBT (Computer-Based Test) mock papers once a month. As competitive exams approach, testing intervals shorten to a weekly rhythm."
            },
            {
                id: "faq_3",
                question: "Is there a facility for individual student tracking?",
                answer: "Absolutely. Every student has a personal dashboard in our application. Our system tracks test performance metrics, attendance, homework completions, and reports this directly to parent accounts via a dynamic scorecard portal."
            },
            {
                id: "faq_4",
                question: "What is your fee refund policy?",
                answer: "We provide a 100% free demo period of three calendar classes. If you choose to officially enroll and wish to exit afterwards, refunds are processed on a pro-rata basis within the first 14 days of formal fee submission."
            }
        ];
        fs.writeFileSync(FAQS_FILE, JSON.stringify(defaultFaqs, null, 2));
    }

    // Default courses catalog listing
    if (!fs.existsSync(COURSES_FILE)) {
        const defaultCourses = [
            {
                id: "course_1",
                title: "Advanced Physics Masterclass",
                category: "science",
                description: "A deep dive into Classical Mechanics, Electrodynamics, and Modern Physics. Ideal for CBSE boards and foundational JEE concepts.",
                duration: "1 Year",
                classLimit: "Class 11-12",
                rating: "4.9",
                price: "120",
                imageUrl: "https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&w=600&q=80"
            },
            {
                id: "course_2",
                title: "Higher Level Mathematics",
                category: "science",
                description: "Mastering Calculus, Coordinate Geometry, Vectors, and Algebra with step-by-step graphical visualizations.",
                duration: "1 Year",
                classLimit: "Class 11-12",
                rating: "4.8",
                price: "130",
                imageUrl: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80"
            },
            {
                id: "course_3",
                title: "Alpha Foundation Program",
                category: "foundation",
                description: "Strengthens fundamental science, math, and logical reasoning to prepare young minds for top marks and talent exams like NTSE.",
                duration: "2 Years",
                classLimit: "Class 8-10",
                rating: "4.9",
                price: "90",
                imageUrl: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80"
            },
            {
                id: "course_4",
                title: "JEE Main & Advanced Elite",
                category: "competitive",
                description: "Intensive problem-solving sessions, full-length test simulators, and weekly Rank Booster modules designed for top IIT entries.",
                duration: "2 Years",
                classLimit: "Class 11-12+",
                rating: "5.0",
                price: "180",
                imageUrl: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80"
            },
            {
                id: "course_5",
                title: "NEET Medical Pathway",
                category: "competitive",
                description: "Exhaustive biology diagram analyses, chemistry naming reactions, and customized physics core prep modules to ace Medical admissions.",
                duration: "2 Years",
                classLimit: "Class 11-12+",
                rating: "4.9",
                price: "180",
                imageUrl: "https://images.unsplash.com/photo-1576086213369-97a306dca665?auto=format&fit=crop&w=600&q=80"
            },
            {
                id: "course_6",
                title: "English Olympiad & Grammar",
                category: "foundation",
                description: "Refine communication mastery, advanced reading comprehension tactics, logic reasoning, and international exam writing practices.",
                duration: "6 Months",
                classLimit: "Class 8-10",
                rating: "4.7",
                price: "75",
                imageUrl: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=600&q=80"
            }
        ];
        fs.writeFileSync(COURSES_FILE, JSON.stringify(defaultCourses, null, 2));
    }
};

initStorage();

// Multer configurations for file upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, UPLOADS_DIR);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + ext);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 15 * 1024 * 1024 }, // 15MB file size limit
    fileFilter: (req, file, cb) => {
        const allowedExts = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.png', '.jpg', '.jpeg', '.txt'];
        const allowedMimes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'image/png',
            'image/jpeg',
            'image/jpg',
            'text/plain'
        ];
        const ext = path.extname(file.originalname).toLowerCase();
        const mime = file.mimetype.toLowerCase();
        
        if (allowedExts.includes(ext) && allowedMimes.includes(mime)) {
            cb(null, true);
        } else {
            cb(new Error('Unsupported file format. Please upload PDFs, Office docs, or images with matching MIME types.'));
        }
    }
});

// Middleware

// 1. Security Headers
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://unpkg.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com", "https://unpkg.com"],
            imgSrc: ["'self'", "data:", "https://images.unsplash.com"],
            connectSrc: ["'self'"],
            objectSrc: ["'none'"],
            upgradeInsecureRequests: [],
        },
    },
}));

// 2. Secure CORS Policy
const corsOptions = {
    origin: process.env.ALLOWED_ORIGIN || '*',
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'x-admin-passcode']
};
app.use(cors(corsOptions));

// 3. Global Rate Limiting
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 200, // Limit each IP to 200 requests per windowMs
    message: { success: false, message: 'Too many requests from this IP, please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
});
app.use(globalLimiter);

// 4. Stricter Rate Limiting for sensitive API endpoints
const apiLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // Limit each IP to 10 submissions per hour
    message: { success: false, message: 'Too many submissions from this IP, please try again after an hour.' }
});
app.use('/api/inquiry', apiLimiter);
app.use('/api/subscribe', apiLimiter);

// 4b. Stricter Rate Limiting for Admin endpoints
const adminLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Increased to 100 for smoother developer testing
    message: { success: false, message: 'Too many attempts from this IP, please try again after 15 minutes.' }
});
app.use('/api/admin', adminLimiter);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 5. Input Sanitization (XSS Prevention)
app.use((req, res, next) => {
    if (req.body && typeof req.body === 'object') {
        for (let key in req.body) {
            if (typeof req.body[key] === 'string') {
                req.body[key] = xss(req.body[key]);
            }
        }
    }
    next();
});

// Request Logger for diagnosing admin submissions
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    if (req.method === 'POST' && req.body) {
        console.log('  Body keys:', Object.keys(req.body));
    }
    next();
});

// Block access to sensitive files and directories
const sensitiveFiles = ['.env', 'server.js', 'package.json', 'package-lock.json', '.md'];
const sensitiveDirs = ['/data'];

app.use((req, res, next) => {
    // Normalize the path to resolve potential path traversal attempts (like '..')
    const normalizedPath = path.normalize(req.path).replace(/\\/g, '/').toLowerCase();
    
    // Prevent fetching the database json files directly or access to config files
    if (sensitiveDirs.some(dir => normalizedPath.startsWith(dir)) || 
        sensitiveFiles.some(file => normalizedPath.endsWith(file.toLowerCase())) ||
        normalizedPath.endsWith('.json')) {
        return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    next();
});

// Serve static web pages safely
app.use(express.static(__dirname));

// Serve uploads safely without sniffing or execution
app.use('/uploads', (req, res, next) => {
    res.setHeader('Content-Security-Policy', "default-src 'none'");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
}, express.static(UPLOADS_DIR));

// Helper: read JSON data
const readJSON = (filePath) => {
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error(`Error reading database file: ${filePath}`, err);
        return [];
    }
};

// Helper: write JSON data
const writeJSON = (filePath, data) => {
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        return true;
    } catch (err) {
        console.error(`Error writing database file: ${filePath}`, err);
        return false;
    }
};

// --- Student API Endpoints ---

// 1. Submit Inquiry Contact Form
app.post('/api/inquiry', (req, res) => {
    const { name, phone, email, course, message } = req.body;

    if (!name || !phone || !email || !course) {
        return res.status(400).json({ 
            success: false, 
            message: "Missing required fields." 
        });
    }

    const inquiries = readJSON(INQUIRIES_FILE);
    const newInquiry = {
        id: 'inq_' + Date.now() + Math.random().toString(36).substr(2, 5),
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        course: course,
        message: (message || '').trim(),
        timestamp: new Date().toISOString()
    };

    inquiries.push(newInquiry);
    const saved = writeJSON(INQUIRIES_FILE, inquiries);

    if (saved) {
        return res.status(201).json({ success: true, message: "Inquiry saved successfully!" });
    } else {
        return res.status(500).json({ success: false, message: "Database write error." });
    }
});

// 2. Submit Newsletter Subscriber
app.post('/api/subscribe', (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ success: false, message: "Email required." });
    }

    const emailTrimmed = email.trim().toLowerCase();
    const subscribers = readJSON(SUBSCRIBERS_FILE);

    const isDuplicate = subscribers.some(sub => sub.email === emailTrimmed);
    if (isDuplicate) {
        return res.status(200).json({ success: true, message: "You are already subscribed!" });
    }

    const newSubscriber = {
        id: 'sub_' + Date.now(),
        email: emailTrimmed,
        timestamp: new Date().toISOString()
    };

    subscribers.push(newSubscriber);
    const saved = writeJSON(SUBSCRIBERS_FILE, subscribers);

    if (saved) {
        return res.status(201).json({ success: true, message: "Subscribed successfully!" });
    } else {
        return res.status(500).json({ success: false, message: "Database write error." });
    }
});

// 3. Get Active Announcements
app.get('/api/updates', (req, res) => {
    const updates = readJSON(UPDATES_FILE);
    res.status(200).json({ success: true, data: updates.reverse() });
});

// 4. Get Available Study Materials
app.get('/api/materials', (req, res) => {
    const materials = readJSON(MATERIALS_FILE);
    res.status(200).json({ success: true, data: materials.reverse() });
});

// 5. Get "What's New" Daily Feed Items
app.get('/api/whats-new', (req, res) => {
    const whatsNew = readJSON(WHATS_NEW_FILE);
    res.status(200).json({ success: true, data: whatsNew.reverse() });
});

// 6. Get Dynamic Configuration Settings
app.get('/api/config', (req, res) => {
    try {
        const config = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
        res.status(200).json({ success: true, data: config });
    } catch (err) {
        res.status(500).json({ success: false, message: "Failed to read config." });
    }
});

// 7. Get Courses Catalog List
app.get('/api/courses', (req, res) => {
    const courses = readJSON(COURSES_FILE);
    res.status(200).json({ success: true, data: courses });
});

// 7b. Get FAQs
app.get('/api/faqs', (req, res) => {
    const faqs = readJSON(FAQS_FILE);
    res.status(200).json({ success: true, data: faqs });
});

// 7c. Get Testimonials
app.get('/api/testimonials', (req, res) => {
    const testimonials = readJSON(TESTIMONIALS_FILE);
    res.status(200).json({ success: true, data: testimonials });
});

// 7d. Get Features
app.get('/api/features', (req, res) => {
    const features = readJSON(FEATURES_FILE);
    res.status(200).json({ success: true, data: features });
});// 7e. Get Q&A / MCQ Questions
app.get('/api/questions', (req, res) => {
    const questions = readJSON(QUESTIONS_FILE);
    res.status(200).json({ success: true, data: questions });
});

// 7f. Submit Answer / Assignment
app.post('/api/submit-answer', (req, res) => {
    upload.single('answerFile')(req, res, (err) => {
        if (err) return res.status(400).json({ success: false, message: err.message });

        const { questionId, studentName, studentEmail, answerText, choiceIndex } = req.body;

        if (!questionId || !studentName || !studentEmail) {
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({ success: false, message: "Missing required fields." });
        }

        const questions = readJSON(QUESTIONS_FILE);
        const question = questions.find(q => q.id === questionId);

        if (!question) {
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(404).json({ success: false, message: "Question not found." });
        }

        const answers = readJSON(ANSWERS_FILE);
        const newAnswer = {
            id: 'ans_' + Date.now() + Math.random().toString(36).substr(2, 5),
            questionId,
            questionTitle: question.title,
            questionType: question.type,
            studentName: studentName.trim(),
            studentEmail: studentEmail.trim().toLowerCase(),
            timestamp: new Date().toISOString()
        };

        if (question.type === 'mcq' || question.type === 'assertion-reason') {
            const selectedChoice = parseInt(choiceIndex, 10);
            newAnswer.choice = selectedChoice;
            newAnswer.isCorrect = (selectedChoice === parseInt(question.correctAnswer, 10));
        } else {
            newAnswer.answerText = (answerText || '').trim();
            if (req.file) {
                newAnswer.filePath = `/uploads/${req.file.filename}`;
                newAnswer.fileName = req.file.originalname;
            } else {
                newAnswer.filePath = '';
                newAnswer.fileName = '';
            }
        }

        answers.push(newAnswer);
        if (writeJSON(ANSWERS_FILE, answers)) {
            res.status(201).json({ 
                success: true, 
                message: "Answer submitted successfully!",
                isCorrect: newAnswer.isCorrect,
                correctAnswer: question.correctAnswer
            });
        } else {
            if (req.file) fs.unlinkSync(req.file.path);
            res.status(500).json({ success: false, message: "Database write error." });
        }
    });
});


// --- Guarded Admin API Endpoints ---

const adminAuthGuard = (req, res, next) => {
    const passcode = req.headers['x-admin-passcode'];
    const validPasscode = process.env.ADMIN_PASSCODE || 'alphaAdmin123';
    
    if (!passcode) {
        return res.status(401).json({ success: false, message: "Unauthorized. Invalid Admin passcode." });
    }

    // Perform timing-safe string comparison to protect against side-channel analysis
    const bufferPasscode = Buffer.from(passcode, 'utf8');
    const bufferValidPasscode = Buffer.from(validPasscode, 'utf8');
    
    let isValid = false;
    if (bufferPasscode.length === bufferValidPasscode.length) {
        isValid = crypto.timingSafeEqual(bufferPasscode, bufferValidPasscode);
    }

    if (!isValid) {
        return res.status(401).json({ success: false, message: "Unauthorized. Invalid Admin passcode." });
    }
    next();
};

// 8. Admin Data Dashboard View
app.get('/api/admin/data', adminAuthGuard, (req, res) => {
    const inquiries = readJSON(INQUIRIES_FILE);
    const subscribers = readJSON(SUBSCRIBERS_FILE);
    const updates = readJSON(UPDATES_FILE);
    const materials = readJSON(MATERIALS_FILE);
    const whatsNew = readJSON(WHATS_NEW_FILE);
    const courses = readJSON(COURSES_FILE);
    const faqs = readJSON(FAQS_FILE);
    const testimonials = readJSON(TESTIMONIALS_FILE);
    const features = readJSON(FEATURES_FILE);
    const questions = readJSON(QUESTIONS_FILE);
    const answers = readJSON(ANSWERS_FILE);
    
    let config = {};
    try {
        config = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
    } catch(e) {}

    res.status(200).json({
        success: true,
        inquiries: inquiries.reverse(),
        subscribers: subscribers.reverse(),
        updates: updates.reverse(),
        materials: materials.reverse(),
        whatsNew: whatsNew.reverse(),
        courses: courses,
        config: config,
        faqs: faqs,
        testimonials: testimonials,
        features: features,
        questions: questions.reverse(),
        answers: answers.reverse()
    });
});

// 9. Admin Save CMS Config Settings
app.post('/api/admin/config', adminAuthGuard, (req, res) => {
    const { 
        brandName, brandAccent, heroTitle, heroSubtitle, 
        statStudents, statRate, statFaculty, themePalette, 
        heroBgPath, logoPath,
        contactAddress, contactPhone, contactEmail, contactLat, contactLng,
        featuresTitle, featuresSubtitle, testimonialsTitle, testimonialsSubtitle
    } = req.body;

    let currentConfig = {};
    try {
        currentConfig = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
    } catch(e) {}

    const updatedConfig = {
        brandName: brandName ? brandName.trim() : (currentConfig.brandName || "ALPHA"),
        brandAccent: brandAccent ? brandAccent.trim() : (currentConfig.brandAccent || "ACADEMY"),
        heroTitle: heroTitle ? heroTitle.trim() : (currentConfig.heroTitle || ""),
        heroSubtitle: heroSubtitle ? heroSubtitle.trim() : (currentConfig.heroSubtitle || ""),
        statStudents: statStudents ? statStudents.toString() : (currentConfig.statStudents || "5000"),
        statRate: statRate ? statRate.toString() : (currentConfig.statRate || "98"),
        statFaculty: statFaculty ? statFaculty.toString() : (currentConfig.statFaculty || "15"),
        themePalette: themePalette || (currentConfig.themePalette || "indigo"),
        heroBgPath: heroBgPath || (currentConfig.heroBgPath || "/assets/hero-bg.png"),
        logoPath: logoPath || (currentConfig.logoPath || "/assets/logo.png"),
        contactAddress: contactAddress ? contactAddress.trim() : (currentConfig.contactAddress || ""),
        contactPhone: contactPhone ? contactPhone.trim() : (currentConfig.contactPhone || ""),
        contactEmail: contactEmail ? contactEmail.trim() : (currentConfig.contactEmail || ""),
        contactLat: contactLat ? contactLat.toString().trim() : (currentConfig.contactLat || "28.6139"),
        contactLng: contactLng ? contactLng.toString().trim() : (currentConfig.contactLng || "77.2090"),
        featuresTitle: featuresTitle ? featuresTitle.trim() : (currentConfig.featuresTitle || ""),
        featuresSubtitle: featuresSubtitle ? featuresSubtitle.trim() : (currentConfig.featuresSubtitle || ""),
        testimonialsTitle: testimonialsTitle ? testimonialsTitle.trim() : (currentConfig.testimonialsTitle || ""),
        testimonialsSubtitle: testimonialsSubtitle ? testimonialsSubtitle.trim() : (currentConfig.testimonialsSubtitle || "")
    };

    try {
        fs.writeFileSync(CONFIG_FILE, JSON.stringify(updatedConfig, null, 2));
        res.status(200).json({ success: true, message: "CMS Configuration settings updated successfully!" });
    } catch (err) {
        res.status(500).json({ success: false, message: "Database write error. Failed to save config." });
    }
});

// 10. Admin Add Announcement Update
app.post('/api/admin/add-update', adminAuthGuard, (req, res) => {
    const { title, content } = req.body;

    if (!title || !content) {
        return res.status(400).json({ success: false, message: "Please provide a title and content." });
    }

    const updates = readJSON(UPDATES_FILE);
    const newUpdate = {
        id: 'upd_' + Date.now(),
        title: title.trim(),
        content: content.trim(),
        timestamp: new Date().toISOString()
    };

    updates.push(newUpdate);
    const saved = writeJSON(UPDATES_FILE, updates);

    if (saved) {
        res.status(201).json({ success: true, message: "Announcement published." });
    } else {
        res.status(500).json({ success: false, message: "Database write error." });
    }
});

// 11. Admin Delete Announcement
app.post('/api/admin/delete-update', adminAuthGuard, (req, res) => {
    const { id } = req.body;
    let updates = readJSON(UPDATES_FILE);
    const filtered = updates.filter(upd => upd.id !== id);

    if (writeJSON(UPDATES_FILE, filtered)) {
        res.status(200).json({ success: true, message: "Announcement deleted." });
    } else {
        res.status(500).json({ success: false, message: "Database write error." });
    }
});

// 12. Admin Upload Study Material
app.post('/api/admin/upload-material', adminAuthGuard, (req, res) => {
    upload.single('materialFile')(req, res, (err) => {
        if (err) return res.status(400).json({ success: false, message: err.message });

        const { title, subject } = req.body;
        if (!title || !subject || !req.file) {
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({ success: false, message: "Missing title, subject or file picker." });
        }

        const materials = readJSON(MATERIALS_FILE);
        const sizeInMb = (req.file.size / (1024 * 1024)).toFixed(2);
        const sizeString = `${sizeInMb} MB`;

        const newMaterial = {
            id: 'mat_' + Date.now(),
            title: title.trim(),
            subject: subject,
            fileName: req.file.originalname,
            filePath: `/uploads/${req.file.filename}`,
            fileSize: sizeString,
            timestamp: new Date().toISOString()
        };

        materials.push(newMaterial);
        if (writeJSON(MATERIALS_FILE, materials)) {
            res.status(201).json({ success: true, message: "Material uploaded!" });
        } else {
            fs.unlinkSync(req.file.path);
            res.status(500).json({ success: false, message: "Database write error." });
        }
    });
});

// 13. Admin Delete Study Material
app.post('/api/admin/delete-material', adminAuthGuard, (req, res) => {
    const { id } = req.body;
    let materials = readJSON(MATERIALS_FILE);
    const materialItem = materials.find(m => m.id === id);

    if (!materialItem) return res.status(404).json({ success: false, message: "Not found." });

    const absoluteFilePath = path.join(__dirname, materialItem.filePath);
    try {
        if (fs.existsSync(absoluteFilePath)) fs.unlinkSync(absoluteFilePath);
    } catch (e) {}

    const filtered = materials.filter(m => m.id !== id);
    if (writeJSON(MATERIALS_FILE, filtered)) {
        res.status(200).json({ success: true, message: "Material deleted." });
    } else {
        res.status(500).json({ success: false, message: "Database write error." });
    }
});

// 14. Admin Add "What's New" Daily Feed Item
app.post('/api/admin/add-whats-new', adminAuthGuard, (req, res) => {
    const { title, category, content } = req.body;

    if (!title || !category || !content) {
        return res.status(400).json({ success: false, message: "Please specify title, category and content." });
    }

    const whatsNew = readJSON(WHATS_NEW_FILE);
    const newFeedItem = {
        id: 'new_' + Date.now(),
        title: title.trim(),
        category: category,
        content: content.trim(),
        timestamp: new Date().toISOString()
    };

    whatsNew.push(newFeedItem);
    if (writeJSON(WHATS_NEW_FILE, whatsNew)) {
        res.status(201).json({ success: true, message: "Update published." });
    } else {
        res.status(500).json({ success: false, message: "Database write error." });
    }
});

// 15. Admin Delete "What's New" Daily Feed Item
app.post('/api/admin/delete-whats-new', adminAuthGuard, (req, res) => {
    const { id } = req.body;
    let whatsNew = readJSON(WHATS_NEW_FILE);
    const filtered = whatsNew.filter(item => item.id !== id);

    if (writeJSON(WHATS_NEW_FILE, filtered)) {
        res.status(200).json({ success: true, message: "Update deleted." });
    } else {
        res.status(500).json({ success: false, message: "Database write error." });
    }
});

// 16. Admin Generic Image Upload (logo, hero visual)
app.post('/api/admin/upload-image', adminAuthGuard, (req, res) => {
    upload.single('imageFile')(req, res, (err) => {
        if (err) return res.status(400).json({ success: false, message: err.message });

        if (!req.file) {
            return res.status(400).json({ success: false, message: "Please select an image file to upload." });
        }

        res.status(200).json({ 
            success: true, 
            message: "Image uploaded successfully!",
            imagePath: `/uploads/${req.file.filename}` 
        });
    });
});

// 17. Admin Add Course Catalog Item
app.post('/api/admin/add-course', adminAuthGuard, (req, res) => {
    upload.single('courseImage')(req, res, (err) => {
        if (err) return res.status(400).json({ success: false, message: err.message });

        const { title, category, description, duration, classLimit, price, imageUrl } = req.body;
        
        if (!title || !category || !description || !duration || !classLimit || !price) {
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({ success: false, message: "Please fill all mandatory text parameters." });
        }

        // Set course cover image path
        let finalImageUrl = imageUrl || '';
        if (req.file) {
            finalImageUrl = `/uploads/${req.file.filename}`;
        }

        if (!finalImageUrl) {
            finalImageUrl = 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80'; // fallback
        }

        const courses = readJSON(COURSES_FILE);
        const newCourse = {
            id: 'course_' + Date.now(),
            title: title.trim(),
            category: category,
            description: description.trim(),
            duration: duration.trim(),
            classLimit: classLimit.trim(),
            rating: "5.0",
            price: price.toString().trim(),
            imageUrl: finalImageUrl
        };

        courses.push(newCourse);
        if (writeJSON(COURSES_FILE, courses)) {
            res.status(201).json({ success: true, message: "Course added successfully!" });
        } else {
            if (req.file) fs.unlinkSync(req.file.path);
            res.status(500).json({ success: false, message: "Database write error." });
        }
    });
});

// 18. Admin Delete Course Catalog Item
app.post('/api/admin/delete-course', adminAuthGuard, (req, res) => {
    const { id } = req.body;
    let courses = readJSON(COURSES_FILE);
    const courseItem = courses.find(c => c.id === id);

    if (!courseItem) return res.status(404).json({ success: false, message: "Course not found." });

    // Delete image if it is uploaded locally
    if (courseItem.imageUrl.startsWith('/uploads/')) {
        const absoluteFilePath = path.join(__dirname, courseItem.imageUrl);
        try {
            if (fs.existsSync(absoluteFilePath)) fs.unlinkSync(absoluteFilePath);
        } catch (e) {}
    }

    const filtered = courses.filter(c => c.id !== id);
    if (writeJSON(COURSES_FILE, filtered)) {
        res.status(200).json({ success: true, message: "Course deleted." });
    } else {
        res.status(500).json({ success: false, message: "Database write error." });
    }
});

// 19. Admin Reset Clear Routines
app.post('/api/admin/clear-inquiries', adminAuthGuard, (req, res) => {
    writeJSON(INQUIRIES_FILE, []);
    res.status(200).json({ success: true, message: "Inquiries cleared." });
});

app.post('/api/admin/clear-subscribers', adminAuthGuard, (req, res) => {
    writeJSON(SUBSCRIBERS_FILE, []);
    res.status(200).json({ success: true, message: "Subscribers cleared." });
});

// Admin Add Testimonial Catalog Item
app.post('/api/admin/add-testimonial', adminAuthGuard, (req, res) => {
    upload.single('testimonialAvatar')(req, res, (err) => {
        if (err) return res.status(400).json({ success: false, message: err.message });

        const { name, role, rating, review, avatarUrl } = req.body;
        
        if (!name || !role || !rating || !review) {
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({ success: false, message: "Please fill all mandatory text fields." });
        }

        let finalAvatarUrl = avatarUrl || '';
        if (req.file) {
            finalAvatarUrl = `/uploads/${req.file.filename}`;
        }

        if (!finalAvatarUrl) {
            finalAvatarUrl = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'; // fallback
        }

        const testimonials = readJSON(TESTIMONIALS_FILE);
        const newTestimonial = {
            id: 'test_' + Date.now(),
            name: name.trim(),
            role: role.trim(),
            rating: parseInt(rating, 10) || 5,
            review: review.trim(),
            avatarUrl: finalAvatarUrl
        };

        testimonials.push(newTestimonial);
        if (writeJSON(TESTIMONIALS_FILE, testimonials)) {
            res.status(201).json({ success: true, message: "Testimonial added successfully!" });
        } else {
            if (req.file) fs.unlinkSync(req.file.path);
            res.status(500).json({ success: false, message: "Database write error." });
        }
    });
});

// Admin Delete Testimonial Catalog Item
app.post('/api/admin/delete-testimonial', adminAuthGuard, (req, res) => {
    const { id } = req.body;
    let testimonials = readJSON(TESTIMONIALS_FILE);
    const item = testimonials.find(t => t.id === id);

    if (!item) return res.status(404).json({ success: false, message: "Testimonial not found." });

    if (item.avatarUrl.startsWith('/uploads/')) {
        const absoluteFilePath = path.join(__dirname, item.avatarUrl);
        try {
            if (fs.existsSync(absoluteFilePath)) fs.unlinkSync(absoluteFilePath);
        } catch (e) {}
    }

    const filtered = testimonials.filter(t => t.id !== id);
    if (writeJSON(TESTIMONIALS_FILE, filtered)) {
        res.status(200).json({ success: true, message: "Testimonial deleted." });
    } else {
        res.status(500).json({ success: false, message: "Database write error." });
    }
});

// Admin Add FAQ
app.post('/api/admin/add-faq', adminAuthGuard, (req, res) => {
    const { question, answer } = req.body;
    if (!question || !answer) {
        return res.status(400).json({ success: false, message: "Please provide both question and answer." });
    }

    const faqs = readJSON(FAQS_FILE);
    const newFaq = {
        id: 'faq_' + Date.now(),
        question: question.trim(),
        answer: answer.trim()
    };
    faqs.push(newFaq);

    if (writeJSON(FAQS_FILE, faqs)) {
        res.status(201).json({ success: true, message: "FAQ published." });
    } else {
        res.status(500).json({ success: false, message: "Database write error." });
    }
});

// Admin Delete FAQ
app.post('/api/admin/delete-faq', adminAuthGuard, (req, res) => {
    const { id } = req.body;
    let faqs = readJSON(FAQS_FILE);
    const filtered = faqs.filter(f => f.id !== id);

    if (writeJSON(FAQS_FILE, filtered)) {
        res.status(200).json({ success: true, message: "FAQ deleted." });
    } else {
        res.status(500).json({ success: false, message: "Database write error." });
    }
});

// Admin Add Feature
app.post('/api/admin/add-feature', adminAuthGuard, (req, res) => {
    const { title, description, icon, glow, bullets } = req.body;
    if (!title || !description || !icon) {
        return res.status(400).json({ success: false, message: "Please fill all mandatory fields (title, description, icon)." });
    }

    const features = readJSON(FEATURES_FILE);
    
    // Parse bullets: can be an array or comma-separated string
    let bulletList = [];
    if (bullets) {
        if (Array.isArray(bullets)) {
            bulletList = bullets.map(b => b.trim()).filter(b => b);
        } else if (typeof bullets === 'string') {
            bulletList = bullets.split(',').map(b => b.trim()).filter(b => b);
        }
    }

    const newFeature = {
        id: 'feat_' + Date.now(),
        title: title.trim(),
        description: description.trim(),
        icon: icon.trim(),
        glow: (glow || 'blue-glow').trim(),
        bullets: bulletList
    };

    features.push(newFeature);
    if (writeJSON(FEATURES_FILE, features)) {
        res.status(201).json({ success: true, message: "Feature added successfully!" });
    } else {
        res.status(500).json({ success: false, message: "Database write error." });
    }
});

// Admin Delete Feature
app.post('/api/admin/delete-feature', adminAuthGuard, (req, res) => {
    const { id } = req.body;
    let features = readJSON(FEATURES_FILE);
    const filtered = features.filter(f => f.id !== id);

    if (writeJSON(FEATURES_FILE, filtered)) {
        res.status(200).json({ success: true, message: "Feature deleted." });
    } else {
        res.status(500).json({ success: false, message: "Database write error." });
    }
});

// Admin Add Question (MCQ/Subjective/Assertion-Reason)
app.post('/api/admin/add-question', adminAuthGuard, (req, res) => {
    const { title, type, subject, options, correctAnswer, assertion, reason } = req.body;

    if (type === 'assertion-reason') {
        if (!assertion || !reason || !subject) {
            return res.status(400).json({ success: false, message: "Assertion-Reason questions require both assertion and reason statements." });
        }
    } else if (!title || !type || !subject) {
        return res.status(400).json({ success: false, message: "Missing required fields (title, type, subject)." });
    }

    const questions = readJSON(QUESTIONS_FILE);
    const newQuestion = {
        id: 'q_' + Date.now() + Math.random().toString(36).substr(2, 5),
        title: type === 'assertion-reason' ? `Assertion: ${assertion.trim()} | Reason: ${reason.trim()}` : title.trim(),
        type: type.trim(), // 'mcq', 'subjective' or 'assertion-reason'
        subject: subject.trim(),
        timestamp: new Date().toISOString()
    };

    if (type === 'assertion-reason') {
        newQuestion.assertion = assertion.trim();
        newQuestion.reason = reason.trim();
    }

    if (type === 'mcq' || type === 'assertion-reason') {
        if (!options || !Array.isArray(options) || options.length < 2 || correctAnswer === undefined) {
            return res.status(400).json({ success: false, message: "This question type requires options array and correct choice index." });
        }
        newQuestion.options = options.map(o => o.trim());
        newQuestion.correctAnswer = parseInt(correctAnswer, 10);
    }

    questions.push(newQuestion);
    if (writeJSON(QUESTIONS_FILE, questions)) {
        res.status(201).json({ success: true, message: "Question published successfully!" });
    } else {
        res.status(500).json({ success: false, message: "Database write error." });
    }
});

// Admin Delete Question
app.post('/api/admin/delete-question', adminAuthGuard, (req, res) => {
    const { id } = req.body;
    let questions = readJSON(QUESTIONS_FILE);
    
    // Also delete any answers submitted for this question
    let answers = readJSON(ANSWERS_FILE);
    const answersForQuestion = answers.filter(ans => ans.questionId === id);
    answersForQuestion.forEach(ans => {
        if (ans.filePath) {
            const absoluteFilePath = path.join(__dirname, ans.filePath);
            try {
                if (fs.existsSync(absoluteFilePath)) fs.unlinkSync(absoluteFilePath);
            } catch (e) {}
        }
    });

    const filteredQuestions = questions.filter(q => q.id !== id);
    const filteredAnswers = answers.filter(ans => ans.questionId !== id);

    if (writeJSON(QUESTIONS_FILE, filteredQuestions) && writeJSON(ANSWERS_FILE, filteredAnswers)) {
        res.status(200).json({ success: true, message: "Question and corresponding answers deleted." });
    } else {
        res.status(500).json({ success: false, message: "Database write error." });
    }
});

// Admin Clear All Student Answers
app.post('/api/admin/clear-answers', adminAuthGuard, (req, res) => {
    let answers = readJSON(ANSWERS_FILE);
    answers.forEach(ans => {
        if (ans.filePath) {
            const absoluteFilePath = path.join(__dirname, ans.filePath);
            try {
                if (fs.existsSync(absoluteFilePath)) fs.unlinkSync(absoluteFilePath);
            } catch (e) {}
        }
    });

    if (writeJSON(ANSWERS_FILE, [])) {
        res.status(200).json({ success: true, message: "All student submissions cleared successfully." });
    } else {
        res.status(500).json({ success: false, message: "Database write error." });
    }
});

// Explicit routes for static HTML files to ensure reliable delivery
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});
app.get('/index.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});
app.get('/admin.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});
app.get('/contact.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'contact.html'));
});
app.get('/courses.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'courses.html'));
});
app.get('/finder.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'finder.html'));
});
app.get('/materials.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'materials.html'));
});
app.get('/practice.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'practice.html'));
});
app.get('/whats-new.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'whats-new.html'));
});

// Catch-all static routing
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`==================================================`);
    console.log(`Alpha Academy Backend running on http://localhost:${PORT}`);
    console.log(`Admin panel route: http://localhost:${PORT}/admin.html`);
    console.log(`==================================================`);
});
