
const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'library_db'
});

db.connect((err) => {
    if (err) {
        console.error('เชื่อมต่อฐานข้อมูลไม่สำเร็จ:', err.message);
        return;
    }

    console.log('เชื่อมต่อฐานข้อมูล MySQL สำเร็จ!');
});

module.exports = db;
