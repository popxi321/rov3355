
const categories = [
    { number: '000', name: 'คอมพิวเตอร์และความรู้ทั่วไป', icon: 'คอมพิวเตอร์' },
    { number: '100', name: 'ปรัชญาและจิตวิทยา', icon: 'จิตวิทยา' },
    { number: '200', name: 'ศาสนา', icon: 'ศาสนา' },
    { number: '300', name: 'สังคมศาสตร์', icon: 'สังคม' },
    { number: '400', name: 'ภาษา', icon: 'ภาษา' },
    { number: '500', name: 'วิทยาศาสตร์', icon: 'วิทยาศาสตร์' },
    { number: '600', name: 'เทคโนโลยี', icon: 'เทคโนโลยี' },
    { number: '700', name: 'ศิลปะและนันทนาการ', icon: 'ศิลปะ' },
    { number: '800', name: 'วรรณคดี', icon: 'วรรณคดี' },
    { number: '900', name: 'ภูมิศาสตร์และประวัติศาสตร์', icon: 'ประวัติศาสตร์' }
];

const books = [
    { id: 1, title: 'พื้นฐานคอมพิวเตอร์', author: 'สมชาย ใจดี', ddc: '000', status: 'ว่าง' },
    { id: 2, title: 'จิตวิทยาเบื้องต้น', author: 'วิชัย แสงทอง', ddc: '100', status: 'ว่าง' },
    { id: 3, title: 'ความรู้เกี่ยวกับศาสนา', author: 'อรทัย สุขใจ', ddc: '200', status: 'ถูกยืม' },
    { id: 4, title: 'สังคมและวัฒนธรรม', author: 'กิตติพงษ์', ddc: '300', status: 'ว่าง' },
    { id: 5, title: 'ภาษาอังกฤษพื้นฐาน', author: 'Mary Smith', ddc: '400', status: 'ว่าง' },
    { id: 6, title: 'วิทยาศาสตร์รอบตัว', author: 'สมศรี', ddc: '500', status: 'ว่าง' },
    { id: 7, title: 'เทคโนโลยีสมัยใหม่', author: 'ธนพล', ddc: '600', status: 'ถูกยืม' },
    { id: 8, title: 'ศิลปะและการออกแบบ', author: 'นภัส', ddc: '700', status: 'ว่าง' },
    { id: 9, title: 'วรรณกรรมไทย', author: 'นักเขียนไทย', ddc: '800', status: 'ว่าง' },
    { id: 10, title: 'ประวัติศาสตร์ไทย', author: 'ประเสริฐ', ddc: '900', status: 'ว่าง' }
];

const categoryList = document.getElementById('categoryList');

categoryList.innerHTML = categories.map(category => `
    <div class="category">
        <div>${category.icon}</div>
        <div class="number">${category.number}</div>
        <p>${category.name}</p>
    </div>
`).join('');

const bookList = document.getElementById('bookList');
const searchInput = document.getElementById('searchInput');

function displayBooks(data) {
    if (data.length === 0) {
        bookList.innerHTML = '<p class="no-result">ไม่พบหนังสือที่ค้นหา</p>';
        return;
    }

    bookList.innerHTML = data.map(book => `
        <div class="book-row">
            <div>
                <h3>${book.title}</h3>
                <p>ผู้แต่ง: ${book.author}</p>
                <p>หมวด DDC: ${book.ddc}</p>
            </div>
            <span class="${book.status === 'ว่าง' ? 'available' : 'borrowed'}">
                ${book.status}
            </span>
        </div>
    `).join('');
}

searchInput.addEventListener('input', function () {
    const keyword = this.value.trim().toLowerCase();

    const result = books.filter(book =>
        book.title.toLowerCase().includes(keyword) ||
        book.author.toLowerCase().includes(keyword) ||
        book.ddc.includes(keyword)
    );

    displayBooks(result);
});

displayBooks(books);
