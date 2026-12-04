document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Navbar Scroll Effect ---
    const navbar = document.getElementById('navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // --- 2. Mobile Menu Toggle ---
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const navLinksItems = document.querySelectorAll('.nav-links a');

    if (hamburger) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            
            // Toggle hamburger icon (bars to times)
            const icon = hamburger.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }

    // Close mobile menu when clicking a link
    navLinksItems.forEach(item => {
        item.addEventListener('click', () => {
            if (navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                const icon = hamburger.querySelector('i');
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    });

    // --- 3. Scroll Reveal Animations ---
    const revealElements = document.querySelectorAll('.reveal, .reveal-up, .reveal-right');
    
    const revealOptions = {
        threshold: 0.15, // Trigger when 15% of the element is visible
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Optional: Stop observing once revealed for one-time animation
                // observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // Initial check for elements already in viewport on load
    setTimeout(() => {
        revealElements.forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight) {
                el.classList.add('active');
            }
        });
    }, 100);

    // --- 4. Active Nav Link Highlighting ---
    const sections = document.querySelectorAll('section');
    
    window.addEventListener('scroll', () => {
        let current = '';
        const scrollY = window.scrollY;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            
            // Adjust threshold as needed
            if (scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        navLinksItems.forEach(a => {
            a.classList.remove('active');
            if (a.getAttribute('href') === `#${current}`) {
                a.classList.add('active');
            }
        });
    });
    
    // Smooth scrolling for anchor links to compensate for fixed header
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                
                // Calculate position minus navbar height
                const navHeight = document.getElementById('navbar').offsetHeight;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - navHeight;
                
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // --- 5. Theme Toggle ---
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = themeToggleBtn.querySelector('i');
    
    // Check for saved theme
    const savedTheme = localStorage.getItem('portfolio-theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
        themeIcon.classList.remove('fa-sun');
        themeIcon.classList.add('fa-moon');
    }

    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        
        if (document.body.classList.contains('light-theme')) {
            themeIcon.classList.remove('fa-sun');
            themeIcon.classList.add('fa-moon');
            localStorage.setItem('portfolio-theme', 'light');
        } else {
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
            localStorage.setItem('portfolio-theme', 'dark');
        }
    });

    // --- 6. Dynamic Certificates Folder ---
    const CERT_GITHUB_API = 'https://api.github.com/repos/ROSHINI075/portfolio/contents/certificates';
    const CERT_LOCAL_MANIFEST = 'certificates/manifest.json';
    const SUPPORTED_CERT_EXTS = ['pdf', 'png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'];

    const certFolderEl = document.getElementById('cert-folder');
    const certCountEl = document.getElementById('cert-folder-count');
    const certListEl = document.getElementById('cert-files-list');
    const toggleFolderBtn = document.getElementById('toggle-folder-btn');
    const refreshCertsBtn = document.getElementById('refresh-certs-btn');
    const folderIconEl = document.getElementById('folder-icon');

    const certModalEl = document.getElementById('cert-modal');
    const certModalBackdrop = document.getElementById('cert-modal-backdrop');
    const certModalClose = document.getElementById('cert-modal-close');
    const certModalTitle = document.getElementById('cert-modal-title');
    const certModalViewer = document.getElementById('cert-modal-viewer');
    const certModalOpen = document.getElementById('cert-modal-open');
    const certModalDownload = document.getElementById('cert-modal-download');

    function formatCertTitle(filename) {
        const base = filename.replace(/\.[^/.]+$/, '');
        return base
            .replace(/[-_]+/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .replace(/\b\w/g, char => char.toUpperCase());
    }

    function formatFileSize(bytes) {
        if (!bytes || typeof bytes !== 'number') return '';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }

    function getFileExt(filename) {
        const parts = filename.split('.');
        return parts.length > 1 ? parts.pop().toLowerCase() : '';
    }

    function getFileIconClass(ext) {
        if (ext === 'pdf') return 'fas fa-file-pdf';
        if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext)) return 'fas fa-file-image';
        return 'fas fa-file-alt';
    }

    function openCertModal(title, url, ext) {
        if (!certModalEl) return;
        certModalTitle.textContent = title;
        certModalOpen.href = url;
        certModalDownload.href = url;
        certModalViewer.innerHTML = '';

        if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext)) {
            const img = document.createElement('img');
            img.src = url;
            img.alt = title;
            certModalViewer.appendChild(img);
        } else if (ext === 'pdf') {
            const iframe = document.createElement('iframe');
            iframe.src = url;
            iframe.title = title;
            certModalViewer.appendChild(iframe);
        } else {
            const fallback = document.createElement('div');
            fallback.className = 'cert-folder-empty';
            fallback.innerHTML = `<i class="fas fa-file-alt"></i><p>Preview unavailable for this file type. Use Open or Download above.</p>`;
            certModalViewer.appendChild(fallback);
        }

        certModalEl.classList.add('open');
        certModalEl.setAttribute('aria-hidden', 'false');
    }

    function closeCertModal() {
        if (!certModalEl) return;
        certModalEl.classList.remove('open');
        certModalEl.setAttribute('aria-hidden', 'true');
        certModalViewer.innerHTML = '';
    }

    if (certModalClose) certModalClose.addEventListener('click', closeCertModal);
    if (certModalBackdrop) certModalBackdrop.addEventListener('click', closeCertModal);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && certModalEl && certModalEl.classList.contains('open')) {
            closeCertModal();
        }
    });

    if (toggleFolderBtn && certFolderEl) {
        toggleFolderBtn.addEventListener('click', () => {
            const isCollapsed = certFolderEl.classList.toggle('collapsed');
            toggleFolderBtn.setAttribute('aria-expanded', String(!isCollapsed));
            const chevron = toggleFolderBtn.querySelector('i');
            if (chevron) {
                chevron.className = isCollapsed ? 'fas fa-chevron-down' : 'fas fa-chevron-up';
            }
            if (folderIconEl) {
                folderIconEl.className = isCollapsed ? 'fas fa-folder' : 'fas fa-folder-open';
            }
        });
    }

    function renderCertificateFiles(files) {
        if (!certListEl || !certCountEl) return;

        const validFiles = (files || []).filter(item => {
            if (!item || (item.type && item.type !== 'file')) return false;
            const ext = getFileExt(item.name || '');
            return SUPPORTED_CERT_EXTS.includes(ext);
        });

        certCountEl.textContent = validFiles.length === 1
            ? '1 certificate'
            : `${validFiles.length} certificates`;

        certListEl.innerHTML = '';

        if (validFiles.length === 0) {
            certListEl.innerHTML = `
                <div class="cert-folder-empty">
                    <i class="fas fa-folder-plus"></i>
                    <p>No certificates added to this folder yet.</p>
                    <p>Click <strong>+ Add</strong> above to upload PDFs or images to <code>certificates/</code> anytime &mdash; they will show up here automatically.</p>
                </div>
            `;
            return;
        }

        validFiles.forEach(file => {
            const ext = getFileExt(file.name);
            const title = formatCertTitle(file.name);
            const sizeText = formatFileSize(file.size);
            const isFileProtocol = window.location.protocol === 'file:';
            const fileUrl = (isFileProtocol && file.download_url)
                ? file.download_url
                : `certificates/${encodeURIComponent(file.name)}`;

            const row = document.createElement('div');
            row.className = 'cert-file-item';

            const info = document.createElement('div');
            info.className = 'cert-file-info';

            const iconWrap = document.createElement('div');
            iconWrap.className = 'cert-file-type-icon';
            const fileIcon = document.createElement('i');
            fileIcon.className = getFileIconClass(ext);
            iconWrap.appendChild(fileIcon);

            const meta = document.createElement('div');
            meta.className = 'cert-file-meta';

            const nameEl = document.createElement('div');
            nameEl.className = 'cert-file-name';
            nameEl.title = file.name;
            nameEl.textContent = title;

            const subEl = document.createElement('div');
            subEl.className = 'cert-file-sub';
            const extSpan = document.createElement('span');
            extSpan.className = 'cert-file-ext';
            extSpan.textContent = ext;
            subEl.appendChild(extSpan);
            if (sizeText) {
                const sizeSpan = document.createElement('span');
                sizeSpan.textContent = `• ${sizeText}`;
                subEl.appendChild(sizeSpan);
            }

            meta.appendChild(nameEl);
            meta.appendChild(subEl);
            info.appendChild(iconWrap);
            info.appendChild(meta);

            const actions = document.createElement('div');
            actions.className = 'cert-file-actions';

            const previewBtn = document.createElement('button');
            previewBtn.type = 'button';
            previewBtn.className = 'folder-action-btn';
            previewBtn.innerHTML = '<i class="fas fa-eye"></i> View';
            previewBtn.addEventListener('click', () => openCertModal(title, fileUrl, ext));

            const openLink = document.createElement('a');
            openLink.href = fileUrl;
            openLink.target = '_blank';
            openLink.rel = 'noopener noreferrer';
            openLink.className = 'folder-action-btn';
            openLink.title = 'Open in new tab';
            openLink.innerHTML = '<i class="fas fa-external-link-alt"></i>';

            actions.appendChild(previewBtn);
            actions.appendChild(openLink);
            row.appendChild(info);
            row.appendChild(actions);
            certListEl.appendChild(row);
        });
    }

    async function loadCertificateFolder(forceRefresh = false) {
        if (!certListEl || !certCountEl) return;

        if (refreshCertsBtn) {
            refreshCertsBtn.querySelector('i')?.classList.add('fa-spin');
        }

        try {
            const url = forceRefresh ? `${CERT_GITHUB_API}?t=${Date.now()}` : CERT_GITHUB_API;
            const response = await fetch(url, {
                headers: { 'Accept': 'application/vnd.github.v3+json' }
            });
            if (!response.ok) throw new Error(`GitHub API ${response.status}`);
            const data = await response.json();
            renderCertificateFiles(Array.isArray(data) ? data : []);
        } catch (err) {
            try {
                const localResp = await fetch(CERT_LOCAL_MANIFEST);
                if (!localResp.ok) throw new Error('No local manifest');
                const localFiles = await localResp.json();
                renderCertificateFiles(Array.isArray(localFiles) ? localFiles : []);
            } catch (fallbackErr) {
                certCountEl.textContent = 'Ready for uploads';
                renderCertificateFiles([]);
            }
        } finally {
            if (refreshCertsBtn) {
                refreshCertsBtn.querySelector('i')?.classList.remove('fa-spin');
            }
        }
    }

    if (certFolderEl) {
        loadCertificateFolder(false);
        if (refreshCertsBtn) {
            refreshCertsBtn.addEventListener('click', () => loadCertificateFolder(true));
        }
    }
});
