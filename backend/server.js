
const express = require('express');
const cors = require('cors');
const path = require('path');
const session = require('express-session');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const db = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND = path.join(__dirname, '../frontend');

// ===============================
// MIDDLEWARE
// ===============================
app.use(cors({
    origin: true,
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET || 'library-secret-key-change-this',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: 'lax'
    }
}));

// ===============================
// PAGE ROUTES
// ===============================

// หน้าหลัก
app.get('/', (req, res) => {
    res.sendFile(path.join(FRONTEND, 'index.html'));
});

// หน้าเข้าสู่ระบบ
app.get('/login.html', (req, res) => {
    res.sendFile(path.join(FRONTEND, 'login.html'));
});

// หน้า Dashboard (ถ้ายังไม่มีไฟล์ ให้กลับหน้าหลัก)
app.get('/dashboard', (req, res) => {
    if (!req.session.member) {
        return res.redirect('/login.html');
    }

    res.sendFile(path.join(FRONTEND, 'index.html'));
});

// ไฟล์ CSS, JS และรูปภาพ
app.use(express.static(FRONTEND));

// ===============================
// REGISTER API
// ===============================
app.post('/api/register', async (req, res) => {
    const { fullname, username, password } = req.body;

    if (!fullname || !username || !password) {
        return res.status(400).json({
            success: false,
            message: 'กรุณากรอกข้อมูลให้ครบ'
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            success: false,
            message: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'
        });
    }

    try {
        db.query(
            'SELECT id FROM members WHERE username = ?',
            [username],
            async (err, results) => {
                if (err) {
                    console.error(err);
                    return res.status(500).json({
                        success: false,
                        message: 'ตรวจสอบฐานข้อมูลไม่สำเร็จ'
                    });
                }

                if (results.length > 0) {
                    return res.status(409).json({
                        success: false,
                        message: 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว'
                    });
                }

                try {
                    const hashedPassword = await bcrypt.hash(password, 10);

                    db.query(
                        `INSERT INTO members
                        (fullname, username, password)
                        VALUES (?, ?, ?)`,
                        [fullname, username, hashedPassword],
                        (err, result) => {
                            if (err) {
                                console.error(err);
                                return res.status(500).json({
                                    success: false,
                                    message: 'บันทึกสมาชิกไม่สำเร็จ'
                                });
                            }

                            res.status(201).json({
                                success: true,
                                message: 'สมัครสมาชิกสำเร็จ กรุณาเข้าสู่ระบบ'
                            });
                        }
                    );
                } catch (error) {
                    console.error(error);
                    res.status(500).json({
                        success: false,
                        message: 'เข้ารหัสรหัสผ่านไม่สำเร็จ'
                    });
                }
            }
        );
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในระบบ'
        });
    }
});

// ===============================
// LOGIN API
// ===============================
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            success: false,
            message: 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน'
        });
    }

    db.query(
        'SELECT * FROM members WHERE username = ?',
        [username],
        async (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).json({
                    success: false,
                    message: 'เชื่อมต่อฐานข้อมูลไม่สำเร็จ'
                });
            }

            if (results.length === 0) {
                return res.status(401).json({
                    success: false,
                    message: 'ไม่พบชื่อผู้ใช้นี้ กรุณาสมัครสมาชิกก่อน'
                });
            }

            const member = results[0];

            try {
                let validPassword = false;

                if (member.password.startsWith('$2')) {
                    validPassword = await bcrypt.compare(
                        password,
                        member.password
                    );
                } else {
                    validPassword = password === member.password;

                    if (validPassword) {
                        const hashed = await bcrypt.hash(password, 10);

                        db.query(
                            'UPDATE members SET password = ? WHERE id = ?',
                            [hashed, member.id]
                        );
                    }
                }

                if (!validPassword) {
                    return res.status(401).json({
                        success: false,
                        message: 'รหัสผ่านไม่ถูกต้อง'
                    });
                }

                req.session.regenerate((sessionError) => {
                    if (sessionError) {
                        console.error(sessionError);
                        return res.status(500).json({
                            success: false,
                            message: 'สร้างเซสชันไม่สำเร็จ'
                        });
                    }

                    req.session.member = {
                        id: member.id,
                        fullname: member.fullname,
                        username: member.username
                    };

                    req.session.save((saveError) => {
                        if (saveError) {
                            console.error(saveError);
                            return res.status(500).json({
                                success: false,
                                message: 'บันทึกการเข้าสู่ระบบไม่สำเร็จ'
                            });
                        }

                        res.json({
                            success: true,
                            message: 'เข้าสู่ระบบสำเร็จ',
                            redirect: '/dashboard',
                            member: req.session.member
                        });
                    });
                });

            } catch (error) {
                console.error(error);
                res.status(500).json({
                    success: false,
                    message: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ'
                });
            }
        }
    );
});

// ===============================
// CHECK LOGIN STATUS
// ===============================
app.get('/api/me', (req, res) => {
    if (!req.session.member) {
        return res.status(401).json({
            success: false,
            loggedIn: false,
            message: 'ยังไม่ได้เข้าสู่ระบบ'
        });
    }

    res.json({
        success: true,
        loggedIn: true,
        member: req.session.member
    });
});

// ===============================
// LOGOUT API
// ===============================
app.post('/api/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'ออกจากระบบไม่สำเร็จ'
            });
        }

        res.clearCookie('connect.sid');

        res.json({
            success: true,
            message: 'ออกจากระบบสำเร็จ'
        });
    });
});

// ===============================
// BOOK SEARCH API
// ===============================
app.get('/api/books', (req, res) => {
    const search = req.query.search || '';

    db.query(
        `SELECT * FROM books
         WHERE title LIKE ?
         OR author LIKE ?
         OR ddc LIKE ?
         ORDER BY id DESC`,
        [`%${search}%`, `%${search}%`, `%${search}%`],
        (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).json({
                    success: false,
                    message: 'ค้นหาหนังสือไม่สำเร็จ'
                });
            }

            res.json(results);
        }
    );
});

// ===============================
// START SERVER
// ===============================
app.listen(PORT, () => {
    console.log('================================');
    console.log(' LIBRARY SYSTEM STARTED');
    console.log(` http://localhost:${PORT}`);
    console.log('================================');
});
