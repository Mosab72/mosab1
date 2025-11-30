// ===================================
// نظام إدارة بيانات العقود
// ===================================

// البيانات الكاملة للعقود (يجب إضافة جميع الـ 445 عقد)
// هذا نموذج يحتوي على جزء من البيانات - يمكن تكملته
const allContracts = [
    // الجامعة الإسلامية (3 عقود)
    {
        id: 1, program: "الاقتصاد", university: "الجامعة الإسلامية", degree: "ماجستير",
        startDate: "2024-03-07", endDate: "2025-03-06", progress: "40",
        progressDesc: "40% - زيارة التحقق", visitDate: "2026-01-25",
        department: "إدارة برامج العلوم الإنسانية والتربوية"
    },
    {
        id: 2, program: "الإعلام والاتصال", university: "الجامعة الإسلامية", degree: "ماجستير",
        startDate: "2024-03-07", endDate: "2025-03-06", progress: "40",
        progressDesc: "40% - زيارة التحقق", visitDate: "2026-02-01",
        department: "إدارة برامج العلوم الإنسانية والتربوية"
    },
    {
        id: 3, program: "أصول التربية الإسلامية", university: "الجامعة الإسلامية", degree: "ماجستير",
        startDate: "2024-03-07", endDate: "2025-03-06", progress: "40",
        progressDesc: "40% - زيارة التحقق", visitDate: "2025-11-30",
        department: "إدارة برامج العلوم الإنسانية والتربوية"
    }
    // يجب إضافة باقي العقود الـ 442 هنا
];

// ===================================
// وظائف التنقل بين التبويبات
// ===================================

document.addEventListener('DOMContentLoaded', function() {
    initializeTabs();
    initializeData();
});

function initializeTabs() {
    const tabs = document.querySelectorAll('.nav-tab');
    const contents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // إزالة active من جميع التبويبات
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));
            
            // إضافة active للتبويب المحدد
            tab.classList.add('active');
            const tabName = tab.getAttribute('data-tab');
            document.getElementById(tabName).classList.add('active');
            
            // تحميل محتوى التبويب
            loadTabContent(tabName);
        });
    });
}

// ===================================
// تحميل محتوى التبويبات
// ===================================

function loadTabContent(tabName) {
    switch(tabName) {
        case 'contracts-status':
            loadContractsStatus();
            break;
        case 'universities':
            loadUniversities();
            break;
        case 'specializations':
            loadSpecializations();
            break;
        case 'contracts-dates':
            loadContractsDates();
            break;
        case 'expiry':
            loadExpiryContracts();
            break;
    }
}

function initializeData() {
    // تحميل البيانات الافتراضية
    loadContractsStatus();
}

// ===================================
// تبويب: حالة العقود
// ===================================

function loadContractsStatus() {
    const tbody = document.getElementById('statusTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    allContracts.forEach(contract => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${contract.program}</td>
            <td>${contract.university}</td>
            <td>${contract.degree}</td>
            <td><span class="status-badge status-${contract.progress}">${contract.progressDesc}</span></td>
            <td>${formatDate(contract.startDate)}</td>
            <td>${formatDate(contract.visitDate)}</td>
            <td>${contract.department}</td>
        `;
        tbody.appendChild(row);
    });
    
    // إضافة وظائف البحث والفلترة
    setupStatusFilters();
}

function setupStatusFilters() {
    const searchInput = document.getElementById('statusSearch');
    const progressFilter = document.getElementById('progressFilter');
    
    if (searchInput) {
        searchInput.addEventListener('input', filterStatusTable);
    }
    
    if (progressFilter) {
        progressFilter.addEventListener('change', filterStatusTable);
    }
}

function filterStatusTable() {
    const searchTerm = document.getElementById('statusSearch')?.value.toLowerCase() || '';
    const progressValue = document.getElementById('progressFilter')?.value || 'all';
    const rows = document.querySelectorAll('#statusTableBody tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        const progressCell = row.querySelector('.status-badge');
        const progress = progressCell?.className.match(/status-(\d+)/)?.[1] || '';
        
        const matchesSearch = text.includes(searchTerm);
        const matchesProgress = progressValue === 'all' || progress === progressValue;
        
        row.style.display = (matchesSearch && matchesProgress) ? '' : 'none';
    });
}

// ===================================
// تبويب: الجامعات
// ===================================

function loadUniversities() {
    const grid = document.getElementById('universitiesGrid');
    if (!grid) return;
    
    // تجميع العقود حسب الجامعة
    const universitiesMap = {};
    
    allContracts.forEach(contract => {
        if (!universitiesMap[contract.university]) {
            universitiesMap[contract.university] = [];
        }
        universitiesMap[contract.university].push(contract);
    });
    
    // تحويل إلى مصفوفة وترتيب حسب عدد العقود
    const universities = Object.entries(universitiesMap)
        .map(([name, contracts]) => ({
            name,
            contracts,
            count: contracts.length
        }))
        .sort((a, b) => b.count - a.count);
    
    // عرض بطاقات الجامعات
    grid.innerHTML = universities.map(uni => `
        <div class="university-card" onclick="showUniversityDetails('${uni.name}')">
            <div class="university-name">${uni.name}</div>
            <div class="university-stats">
                <div class="uni-stat">
                    <span class="uni-stat-number">${uni.count}</span>
                    <span class="uni-stat-label">عدد العقود</span>
                </div>
                <div class="uni-stat">
                    <span class="uni-stat-number">${countDegrees(uni.contracts)}</span>
                    <span class="uni-stat-label">التخصصات</span>
                </div>
            </div>
        </div>
    `).join('');
    
    // إضافة وظائف البحث
    setupUniversitySearch();
}

function countDegrees(contracts) {
    const degrees = new Set(contracts.map(c => c.degree));
    return degrees.size;
}

function setupUniversitySearch() {
    const searchInput = document.getElementById('universitySearch');
    if (!searchInput) return;
    
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const cards = document.querySelectorAll('.university-card');
        
        cards.forEach(card => {
            const text = card.textContent.toLowerCase();
            card.style.display = text.includes(term) ? '' : 'none';
        });
    });
}

function showUniversityDetails(universityName) {
    const contracts = allContracts.filter(c => c.university === universityName);
    const modal = document.getElementById('universityModal');
    const details = document.getElementById('universityDetails');
    
    if (!modal || !details) return;
    
    // إنشاء محتوى التفاصيل
    details.innerHTML = `
        <h2 style="color: var(--primary-color); margin-bottom: 20px;">${universityName}</h2>
        <div style="margin-bottom: 20px;">
            <strong>عدد العقود:</strong> ${contracts.length} عقد
        </div>
        <div class="table-container">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>البرنامج</th>
                        <th>الدرجة</th>
                        <th>نسبة الإنجاز</th>
                        <th>تاريخ البداية</th>
                        <th>تاريخ الانتهاء</th>
                        <th>الإدارة المختصة</th>
                    </tr>
                </thead>
                <tbody>
                    ${contracts.map(c => `
                        <tr>
                            <td>${c.program}</td>
                            <td>${c.degree}</td>
                            <td><span class="status-badge status-${c.progress}">${c.progressDesc}</span></td>
                            <td>${formatDate(c.startDate)}</td>
                            <td>${formatDate(c.endDate)}</td>
                            <td>${c.department}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    modal.classList.add('active');
    
    // إغلاق المودال
    const closeBtn = modal.querySelector('.close-modal');
    closeBtn.onclick = () => modal.classList.remove('active');
    
    modal.onclick = (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    };
}

// ===================================
// تبويب: التخصصات
// ===================================

function loadSpecializations() {
    const departments = {
        engineering: "إدارة برامج العلوم الهندسية وعلوم الحاسب",
        health: "إدارة برامج العلوم الصحية",
        humanities: "إدارة برامج العلوم الإنسانية والتربوية",
        islamic: "إدارة برامج العلوم الإسلامية والعربية",
        science: "إدارة برامج التخصصات العلمية"
    };
    
    Object.entries(departments).forEach(([key, dept]) => {
        const container = document.getElementById(`${key}-specs`);
        if (!container) return;
        
        // تجميع التخصصات
        const specs = {};
        allContracts
            .filter(c => c.department === dept)
            .forEach(c => {
                if (!specs[c.program]) {
                    specs[c.program] = [];
                }
                specs[c.program].push(c);
            });
        
        // عرض التخصصات
        container.innerHTML = Object.entries(specs)
            .sort((a, b) => b[1].length - a[1].length)
            .map(([spec, contracts]) => `
                <div class="spec-item" onclick="showSpecDetails('${spec}', '${dept}')">
                    <span class="spec-name">${spec}</span>
                    <span class="spec-count">${contracts.length}</span>
                </div>
            `).join('');
    });
    
    // إضافة تأثيرات التوسيع/الطي
    setupSpecCategories();
}

function setupSpecCategories() {
    const titles = document.querySelectorAll('.spec-category-title');
    
    titles.forEach(title => {
        title.addEventListener('click', () => {
            const list = title.nextElementSibling;
            if (list) {
                list.style.display = list.style.display === 'none' ? 'grid' : 'none';
            }
        });
    });
}

function showSpecDetails(specName, department) {
    const contracts = allContracts.filter(c => 
        c.program === specName && c.department === department
    );
    
    const modal = document.getElementById('specModal');
    const details = document.getElementById('specDetails');
    
    if (!modal || !details) return;
    
    details.innerHTML = `
        <h2 style="color: var(--primary-color); margin-bottom: 20px;">${specName}</h2>
        <div style="margin-bottom: 20px;">
            <strong>عدد العقود:</strong> ${contracts.length} عقد
        </div>
        <div class="table-container">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>الجامعة</th>
                        <th>الدرجة</th>
                        <th>نسبة الإنجاز</th>
                        <th>تاريخ البداية</th>
                        <th>تاريخ الانتهاء</th>
                    </tr>
                </thead>
                <tbody>
                    ${contracts.map(c => `
                        <tr>
                            <td>${c.university}</td>
                            <td>${c.degree}</td>
                            <td><span class="status-badge status-${c.progress}">${c.progressDesc}</span></td>
                            <td>${formatDate(c.startDate)}</td>
                            <td>${formatDate(c.endDate)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    modal.classList.add('active');
    
    const closeBtn = modal.querySelector('.close-modal');
    closeBtn.onclick = () => modal.classList.remove('active');
    
    modal.onclick = (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    };
}

// ===================================
// تبويب: العقود بالتواريخ
// ===================================

function loadContractsDates() {
    const searchBtn = document.getElementById('searchDateBtn');
    if (!searchBtn) return;
    
    searchBtn.addEventListener('click', searchByDate);
    
    // عرض الجدول الزمني
    displayTimeline();
}

function searchByDate() {
    const dateInput = document.getElementById('searchDate');
    const dateType = document.getElementById('dateType');
    const resultsDiv = document.getElementById('dateSearchResults');
    
    if (!dateInput || !dateType || !resultsDiv) return;
    
    const searchDate = dateInput.value;
    const type = dateType.value;
    
    if (!searchDate) {
        resultsDiv.innerHTML = '<div class="no-results">الرجاء اختيار تاريخ للبحث</div>';
        return;
    }
    
    // البحث في العقود
    const results = allContracts.filter(c => {
        if (type === 'start') return c.startDate === searchDate;
        if (type === 'end') return c.endDate === searchDate;
        if (type === 'visit') return c.visitDate === searchDate;
        return false;
    });
    
    // عرض النتائج
    if (results.length === 0) {
        resultsDiv.innerHTML = '<div class="no-results">لا توجد عقود في هذا التاريخ</div>';
        return;
    }
    
    resultsDiv.innerHTML = `
        <div class="results-count">تم العثور على ${results.length} عقد</div>
        <div class="table-container">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>البرنامج</th>
                        <th>الجامعة</th>
                        <th>الدرجة</th>
                        <th>تاريخ البداية</th>
                        <th>تاريخ الانتهاء</th>
                    </tr>
                </thead>
                <tbody>
                    ${results.map(c => `
                        <tr>
                            <td>${c.program}</td>
                            <td>${c.university}</td>
                            <td>${c.degree}</td>
                            <td>${formatDate(c.startDate)}</td>
                            <td>${formatDate(c.endDate)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function displayTimeline() {
    const container = document.getElementById('contractsTimeline');
    if (!container) return;
    
    // تجميع العقود حسب السنة والشهر
    const timeline = {};
    
    allContracts.forEach(c => {
        const date = new Date(c.startDate);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        if (!timeline[key]) {
            timeline[key] = [];
        }
        timeline[key].push(c);
    });
    
    // ترتيب وعرض الجدول الزمني
    const sortedKeys = Object.keys(timeline).sort();
    
    container.innerHTML = sortedKeys.map(key => {
        const [year, month] = key.split('-');
        const contracts = timeline[key];
        
        return `
            <div class="timeline-item">
                <div class="timeline-marker"></div>
                <div class="timeline-content">
                    <div class="timeline-date">${getMonthName(month)} ${year}</div>
                    <div>${contracts.length} عقد</div>
                    <div style="margin-top: 10px; font-size: 14px;">
                        ${contracts.slice(0, 3).map(c => `
                            <div style="padding: 5px 0;">${c.program} - ${c.university}</div>
                        `).join('')}
                        ${contracts.length > 3 ? `<div style="color: var(--primary-color);">... وغيرها</div>` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ===================================
// تبويب: العقود حسب الانتهاء
// ===================================

function loadExpiryContracts() {
    const now = new Date('2025-11-30'); // التاريخ الحالي
    const end2024 = new Date('2024-12-31');
    const endH1_2025 = new Date('2025-06-30');
    const endH2_2025 = new Date('2025-12-31');
    
    const categories = {
        'expiry-2024': [],
        'expiry-h1-2025': [],
        'expiry-h2-2025': [],
        'expiry-2026': []
    };
    
    allContracts.forEach(c => {
        const endDate = new Date(c.endDate);
        
        if (endDate <= end2024) {
            categories['expiry-2024'].push(c);
        } else if (endDate <= endH1_2025) {
            categories['expiry-h1-2025'].push(c);
        } else if (endDate <= endH2_2025) {
            categories['expiry-h2-2025'].push(c);
        } else {
            categories['expiry-2026'].push(c);
        }
    });
    
    // عرض كل فئة
    Object.entries(categories).forEach(([id, contracts]) => {
        const container = document.getElementById(id);
        if (!container) return;
        
        if (contracts.length === 0) {
            container.innerHTML = '<div class="no-results">لا توجد عقود في هذه الفئة</div>';
            return;
        }
        
        container.innerHTML = contracts.map(c => `
            <div class="contract-item">
                <div class="contract-name">${c.program}</div>
                <div class="contract-university">${c.university} - ${c.degree}</div>
                <div class="contract-dates">
                    <span>البداية: ${formatDate(c.startDate)}</span>
                    <span>الانتهاء: ${formatDate(c.endDate)}</span>
                </div>
            </div>
        `).join('');
    });
}

// ===================================
// وظائف مساعدة
// ===================================

function formatDate(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
}

function getMonthName(month) {
    const months = [
        'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ];
    return months[parseInt(month) - 1];
}

// ملاحظة: يجب إضافة جميع الـ 445 عقد في مصفوفة allContracts
// لإكمال النظام بشكل كامل