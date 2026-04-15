const projects = {
    movesync: {
        id: 'movesync',
        favicon: { color: '#1a73e8', letter: 'M' },
        domain: 'movesync.com › seo-specialist',
        title: 'SEO Specialist - Movesync Official (06/2025 - Nay)',
        snippet: '"Không phải ai cũng được giao giữ 1.3 triệu Active Users/tháng. Tôi làm điều đó bằng cách triển khai 500+ bài chuẩn SEO, audit kỹ thuật liên tục và xây Topic Cluster từ data Google Ads thật."',
        tags: [
            { label: 'Technical SEO', type: 'blue' },
            { label: '1.3M users/tháng', type: 'green' },
            { label: 'Topic Cluster', type: 'blue' },
            { label: 'GA4 & GSC', type: 'blue' }
        ],
        hero: { company: 'Movesync', role: 'SEO Specialist', time: '06/2025 – Nay' },
        story: 'Tham gia vận hành hệ thống 1.3 triệu Active Users/tháng, mình nhận ra làm dự án lớn là bài toán của làm việc nhóm. Thời điểm đó, rủi ro lớn nhất là các lỗi kỹ thuật cũ (legacy) có thể kéo sập traffic bất cứ lúc nào. Thay vì hối thúc đẩy bài, mình chịu trách nhiệm Audit toàn diện phần Technical và ngồi lại với team Dev để xử lý triệt để nền tảng trước. Khi web đã "khỏe", mình mới lên bộ Topic Cluster dựa trên số liệu Google Ads thật để team Content tự tin viết 500+ bài chuẩn SEO. Trải nghiệm này dạy cho mình rằng: Content là lớp áo, nhưng Technical, Data và Teamwork mới là bộ khung giữ cho dự án đứng vững.',
        metrics: [
            { val: '1.3M', lbl: 'Active Users/tháng' },
            { val: '500+', lbl: 'Bài SEO triển khai' },
            { val: '10K+', lbl: 'Organic mới' }
        ],
        actions: [
            'Audit toàn diện cấu trúc kỹ thuật website chặn spam score.',
            'Lên outline và quản lý content sản xuất 500+ bài viết.',
            'Sử dụng data thực tế từ chiến dịch Search Ads để xây dựng cấu trúc Topic Cluster sát intent người dùng nhất.'
        ],
        gallery: [
            { url: 'assets/movesync/movesync_ga4_1trieu.jpg', caption: 'GA4 - 1 triệu traffic dự án Movesync' },
            { url: 'assets/movesync/movesync_cms_500posts.png', caption: 'Quản trị CMS với 500+ bài viết chuẩn SEO' },
            { url: 'assets/movesync/GA4-movesync-nguon.jpg', caption: 'Báo cáo nguồn lưu lượng truy cập' }
        ],
        tools: ['GA4', 'GSC', 'Screaming Frog', 'Ahrefs', 'Google Ads Data']
    },
    ducduong: {
        id: 'ducduong',
        favicon: { color: 'transparent', image: 'assets/ducduong/logo-ducduong.png' },
        domain: 'ducduong.com › marketing-fullstack',
        title: 'Nhân viên Marketing Fullstack - Đức Dương Co. (03/2024 - 04/2025)',
        snippet: '"Bắt đầu từ website 0 traffic. Kết thúc với 1.7K organic, 77 bài viết, 10 bài top 10 và chi phí Ads 17K/tin nhắn. Không chỉ SEO - còn quay chụp, chạy Ads, đọc data và ra quyết định."',
        tags: [
            { label: '0 → 1.7K traffic', type: 'green' },
            { label: 'Google + FB Ads', type: 'orange' },
            { label: 'Fullstack Marketing', type: 'blue' },
            { label: 'Content', type: 'blue' }
        ],
        hero: { company: 'Đức Dương Co.', role: 'Marketing Fullstack', time: '03/2024 – 04/2025' },
        story: 'Bắt đầu dự án, website hoàn toàn là con số 0 tròn trĩnh - 0 traffic, 0 keyword. Áp lực là phải ra lead với ngân sách hạn hẹp. Tôi tự tay làm mọi thứ từ viết 77 bài SEO onpage, quay chụp edit nội dung cho nền tảng Social, đến tự set up chiến dịch Google và Facebook Ads. Kết thúc bằng việc đẩy traffic lên 1.7K, đưa 10 bài vào Top 10 và ép giá tin nhắn xuống còn mốc lý tưởng 17K. Bài học: Khi không có ngân sách khủng, sự linh hoạt (full-stack) và khả năng test liên tục định đoạt người thắng.',
        metrics: [
            { val: '1.7K', lbl: 'Organic Traffic' },
            { val: '77', lbl: 'Bài viết Onpage' },
            { val: '10', lbl: 'Bài viết Top 10' },
            { val: '17K', lbl: 'Chi phí/tin nhắn Ads' }
        ],
        actions: [
            'Tự triển khai từ A-Z 77 bài chuẩn SEO. 10 bài lọt top 10 tự nhiên.',
            'Quay, chụp và edit video ngắn đa nền tảng (Tiktok, Reels).',
            'Thiết lập, đo lường và tối ưu Ads FB/Google để có CPA siêu rẻ (17K/lead).'
        ],
        gallery: [
            { url: 'assets/ducduong/ducduong_seo_ranking.png', caption: 'Thứ hạng từ khóa SEO ngành thiết bị y tế' },
            { url: 'assets/ducduong/semrush-ducduong.png', caption: 'Phân tích traffic từ Semrush' },
            { url: 'assets/ducduong/ducduong_kinhhienvi.png', caption: 'Landing page sản phẩm chủ đạo' }
        ],
        tools: ['WordPress', 'Google Ads', 'Meta Ads', 'CapCut', 'Canva']
    },
    xomgiadung: {
        id: 'xomgiadung',
        favicon: { color: 'transparent', image: 'assets/xomgiadung/logo-xomgiadung.png' },
        domain: 'xomgiadung.com › co-founder',
        title: 'Co-Founder & Marketing Lead - Xóm Gia Dụng (01/2024 - 04/2024)',
        snippet: '"Tự xây từ đầu. Tự vận hành đa kênh. 300 triệu VNĐ doanh thu trong 4 tháng. Kênh TikTok 6K followers. Đây là lúc tôi học được rằng marketing thật sự là tạo ra tiền, không phải chỉ traffic."',
        tags: [
            { label: '300M / 4 tháng', type: 'green' },
            { label: 'TikTok 6K+', type: 'blue' },
            { label: 'E-commerce', type: 'orange' },
            { label: 'Đa kênh', type: 'blue' }
        ],
        hero: { company: 'Xóm Gia Dụng', role: 'Co-Founder & Marketing Lead', time: '01/2024 – 04/2024' },
        story: 'Đây không chỉ là nhận lương làm việc, mà là cuộc chiến khởi nghiệp. Tự xây từ đầu nền tảng web e-commerce và tự tay vận hành marketing đa kênh. Đẩy mạnh mảng short-video giúp kênh TikTok đạt 6,000+ followers tự nhiên trong thời gian rất ngắn. Kết quả mang lại mức doanh thu 300 triệu VNĐ trong vòng 4 tháng tiên quyết. Đây là lúc tôi học được rẳng marketing thật sự là phải gắn với P&L, phải tạo ra tiền thật sự, chứ không phải chỉ là vanity metrics (số liệu ảo) như lượng traffic không ra đơn.',
        metrics: [
            { val: '300M', lbl: 'Doanh thu 4 tháng' },
            { val: '6K+', lbl: 'TikTok Followers' },
            { val: 'Đa kênh', lbl: 'Omnichannel' }
        ],
        actions: [
            'Thiết lập toàn bộ hệ thống web thương mại điện tử Xomgiadung.com.',
            'Lên ý tưởng, quay video, phát triển kênh TikTok "xom.giadung".',
            'Chạy chiến dịch chuyển đổi ra số trực tiếp cho các mùa sale ngắn hạn.'
        ],
        gallery: [
            { url: 'assets/xomgiadung/facebook-xomgiadung.png', caption: 'Quản lý Fanpage và hệ thống quảng cáo Facebook' },
            { url: 'assets/xomgiadung/xomgiadung_profile.png', caption: 'Giao diện Profile TikTok 6K Followers' }
        ],
        tools: ['Woo', 'TikTok Seller', 'Ads Manager']
    },
    suamayingiare: {
        id: 'suamayingiare',
        favicon: { color: 'transparent', image: 'assets/suamayingiare/logo-suamayingiare.png' },
        domain: 'suamayingiare.com › seo-case-study',
        title: 'Chuyên viên SEO Freelance - Suamayingiare.com',
        snippet: '"Case study Local SEO đầu tiên tôi tự nhận. Từ 10 lên 1.500 organic traffic/tháng. Audit kỹ thuật, lập phễu chuyển đổi, tracking GA4 + GSC. Từ đây tôi hiểu SEO phải đo bằng chuyển đổi, không phải click."',
        tags: [
            { label: '10 → 1.5K traffic', type: 'green' },
            { label: 'Local SEO', type: 'blue' },
            { label: 'Conversion Funnel', type: 'blue' },
            { label: 'GA4 & GSC', type: 'blue' }
        ],
        hero: { company: 'Suamayingiare.com', role: 'Chuyên viên SEO (Freelance)', time: 'Dự án Freelance' },
        story: 'Đây là case study Local SEO đầu tiên tôi đánh cược tự nhận làm độc lập. Xuất phát điểm trang web tơi tả và mốc traffic lẹt đẹt ~10/tháng. Sau vài tuần audit kỹ thuật, sửa luồng user flow và nhồi Local SEO mạnh mẽ, con số nhảy tọt lên 1.500 organic traffic/tháng. Hệ thống Tracking GA4 + GSC lần đầu tiên được đo ni đóng giày chặt chẽ cho khách hàng. Từ lúc này, tôi hiểu rõ rệt: SEO mảng Local bắt buộc phải đo bằng điện thoại reng (chuyển đổi), tuyệt đối không phải bằng số click chuột vô nghĩa.',
        metrics: [
            { val: '150x', lbl: 'Tốc độ tăng trưởng' },
            { val: '1.5K', lbl: 'Organic Traffic' },
            { val: 'Top 1', lbl: 'Keyword Local' }
        ],
        actions: [
            'Audit tổng thể Technical SEO website ngành dịch vụ sửa chữa.',
            'Xây dựng và tối ưu hệ thống Local Map (Google Business Profile).',
            'Thiết lập hệ thống tracking chuyển đổi cuộc gọi và điền form bằng GTM, GA4.'
        ],
        gallery: [
            { url: 'assets/suamayingiare/gcs-suamayingiare.png', caption: 'GSC - Tăng trưởng traffic từ 10 lên 1.5K' },
            { url: 'assets/suamayingiare/suamayin_map_top1.png', caption: 'Google Map Top 1 từ khóa ngành' },
            { url: 'assets/suamayingiare/dashboard-suamayingiare.png', caption: 'Dashboard tracking chuyển đổi chi tiết' }
        ],
        tools: ['Google Business Profile', 'GTM', 'GA4', 'GSC', 'Yoast/RankMath']
    }
};

document.addEventListener('DOMContentLoaded', () => {
    // 1. Intro Animation Logic
    const introScreen = document.getElementById('intro-screen');
    const serpScreen = document.getElementById('serp-screen');
    const introTyper = document.getElementById('intro-typer');
    const searchLogo = document.getElementById('intro-logo');
    const searchBox = document.getElementById('intro-box');

    const textToType = "Đỗ Văn Hải";
    const suggestionsData = [
        "Đỗ Văn Hải SEO Specialist",
        "Đỗ Văn Hải Portfolio",
        "Đỗ Văn Hải kinh nghiệm thực chiến",
        "Đỗ Văn Hải dự án thành công",
        "Đỗ Văn Hải Movesync"
    ];

    let typeIndex = 0;
    const suggestionsEl = document.getElementById('intro-suggestions');

    function typeWriter() {
        if (typeIndex < textToType.length) {
            introTyper.textContent += textToType.charAt(typeIndex);
            typeIndex++;

            // Show suggestions after 3 characters
            if (typeIndex >= 3) {
                renderSuggestions(introTyper.textContent);
                searchBox.classList.add('expanded');
                suggestionsEl.style.display = 'block';
            }

            setTimeout(typeWriter, 80);
        } else {
            // Blink cursor & wait 400ms before fake enter
            setTimeout(() => {
                searchBox.classList.add('pulse-anim');
                document.getElementById('intro-cursor').style.display = 'none';

                // Animate box and logo away
                setTimeout(() => {
                    // Hide suggestions before transition
                    suggestionsEl.style.display = 'none';
                    searchBox.classList.remove('expanded');

                    introScreen.classList.add('slide-up-fade');

                    setTimeout(() => {
                        introScreen.style.display = 'none';
                        serpScreen.style.display = 'block';
                        triggerSerpStaggeredFade();
                    }, 400); // Wait for slide up
                }, 400); // 400ms delay after typing
            }, 400);
        }
    }

    function renderSuggestions(currentText) {
        suggestionsEl.innerHTML = suggestionsData.map(s => {
            const display = s.replace(currentText, `<b>${currentText}</b>`);
            return `
                <div class="suggestion-item">
                    <svg class="suggestion-icon" viewBox="0 0 24 24" width="16" height="16">
                        <path fill="#9aa0a6" d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
                    </svg>
                    <div class="suggestion-text">${display}</div>
                </div>
            `;
        }).join('');
    }

    setTimeout(typeWriter, 300); // Initial delay

    function triggerSerpStaggeredFade() {
        const els = [
            document.querySelector('.serp-header'),
            document.querySelector('.serp-navbar-wrap'),
            document.querySelector('.stats-bar'),
            ...document.querySelectorAll('.result-item'),
            document.querySelector('.serp-right')
        ];

        els.forEach((el, index) => {
            if (el) {
                el.style.opacity = 0;
                el.style.transform = 'translateY(20px)';
                el.style.animation = `fadeUp 0.4s ease forwards ${index * 0.08}s`;
            }
        });
    }

    // 2. Render Results Function
    const resultsContainer = document.getElementById('results-container');
    Object.keys(projects).forEach(key => {
        const p = projects[key];
        const tagsHtml = p.tags.map(t => `<span class="tag tag-${t.type}">${t.label}</span>`).join('');

        const faviconContent = p.favicon.image
            ? `<img src="${p.favicon.image}" alt="Logo" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`
            : p.favicon.letter;

        const resultHTML = `
            <div class="result-item" onclick="openCaseStudy('${p.id}')">
                <div class="result-header">
                    <div class="result-favicon" style="background-color: ${p.favicon.color}">${faviconContent}</div>
                    <div class="result-domain">${p.domain}</div>
                </div>
                <h3 class="result-title">${p.title}</h3>
                <div class="result-snippet">${p.snippet}</div>
                <div class="result-tags">${tagsHtml}</div>
            </div>
        `;
        resultsContainer.innerHTML += resultHTML;
    });

    // 3. Knowledge Panel Expansion
    const kpWrapper = document.getElementById('kp-modal-wrapper');
    const kpContainer = document.getElementById('kp-display');
    const kpOverlay = document.getElementById('kp-expanded-panel');
    const kpBackdrop = document.getElementById('kp-overlay-backdrop');

    function openKP() {
        if (window.innerWidth < 768) return;
        kpWrapper.style.display = 'flex';
        // Force reflow
        kpOverlay.offsetWidth;

        kpOverlay.classList.add('active');
        kpBackdrop.classList.add('active');
        document.body.style.overflow = 'hidden'; // chặn scroll body khi modal mở
    }

    function closeKP() {
        kpOverlay.classList.remove('active');
        kpBackdrop.classList.remove('active');
        document.body.style.overflow = ''; // khôi phục scroll
        setTimeout(() => {
            kpWrapper.style.display = 'none';
        }, 320);
    }

    document.getElementById('btn-kp-expand').addEventListener('click', openKP);
    kpContainer.addEventListener('click', (e) => {
        if (!e.target.closest('.btn-blue') && !e.target.closest('.kp-link')) {
            openKP();
        }
    });

    document.getElementById('kp-close-btn').addEventListener('click', closeKP);
    document.getElementById('btn-kp-close-panel').addEventListener('click', closeKP);
    kpBackdrop.addEventListener('click', closeKP);


    // 4. Case Study Logic
    const vSerp = document.getElementById('serp-screen');
    const vCaseStudy = document.getElementById('case-study-screen');
    const csBackBtn = document.getElementById('cs-back-btn');

    window.openCaseStudy = function (id) {
        const p = projects[id];

        // Populate
        document.getElementById('cs-company').textContent = p.hero.company;
        document.getElementById('cs-company').style.color = '#888';
        // using the accent color for left border
        document.getElementById('cs-hero').style.borderLeftColor = p.favicon.color;
        document.getElementById('cs-title').textContent = p.hero.role;
        document.getElementById('cs-time').textContent = p.hero.time;

        document.getElementById('cs-story').textContent = p.story;

        document.getElementById('cs-metrics').innerHTML = p.metrics.map(m => `
            <div class="cs-metric-box">
                <div class="cs-metric-val">${m.val}</div>
                <div class="cs-metric-lbl">${m.lbl}</div>
            </div>
        `).join('');

        document.getElementById('cs-actions').innerHTML = p.actions.map(a => `<li>${a}</li>`).join('');

        document.getElementById('cs-gallery').innerHTML = p.gallery.map(g => `
            <div class="gallery-item" onclick="openLightbox('${g.url}', '${g.caption}')">
                <img src="${g.url}" alt="${g.caption}" class="placeholder-img" onerror="this.src='https://placehold.co/400x300/e8f0fe/1a73e8?text=Image+Placeholder'">
                <div class="gallery-caption">${g.caption}</div>
            </div>
        `).join('');

        document.getElementById('cs-tools').innerHTML = p.tools.map(t => `<span class="tag tag-blue">${t}</span>`).join('');

        // Switch View
        vSerp.style.display = 'none';
        vCaseStudy.style.display = 'block';
        window.scrollTo(0, 0);

        // Small fade animation
        vCaseStudy.style.animation = 'fadeIn 0.25s ease forwards';
    };

    csBackBtn.addEventListener('click', () => {
        vCaseStudy.style.display = 'none';
        vSerp.style.display = 'block';
        // Reset transform animation state safely
        const els = document.querySelectorAll('.serp-header, .serp-navbar-wrap, .stats-bar, .result-item, .serp-right');
        els.forEach(el => {
            el.style.opacity = 1;
            el.style.transform = 'translateY(0)';
            el.style.animation = 'none';
        });
        window.scrollTo(0, 0);
    });

    // 5. Lightbox Logic
    const lbOverlay = document.getElementById('lightbox-overlay');
    const lbImg = document.getElementById('lightbox-img');

    window.openLightbox = function (src, caption) {
        lbImg.src = src;
        // Fallback for placeholder
        if (src.includes('REPLACE')) {
            lbImg.src = 'https://placehold.co/800x600/e8f0fe/1a73e8?text=Image+Expanded';
        }
        lbOverlay.querySelector('.lb-caption').textContent = caption || '';
        lbOverlay.style.display = 'flex';
        document.body.style.overflow = 'hidden'; // chặn scroll body khi lightbox mở
    }

    window.closeLightbox = function () {
        lbOverlay.style.display = 'none';
        document.body.style.overflow = ''; // khôi phục scroll
    }

    lbOverlay.addEventListener('click', (e) => {
        if (e.target === lbOverlay) closeLightbox();
    });
    // Global listeners for closing modal
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (kpWrapper.style.display === 'flex') closeKP();
            if (lbOverlay.style.display === 'flex') closeLightbox();
        }
    });
});
