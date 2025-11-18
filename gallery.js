// gallery.js - Script untuk halaman gallery

// Cek apakah user sudah login
const isLoggedIn = sessionStorage.getItem('isLoggedIn');
const userRole = sessionStorage.getItem('userRole');

if (!isLoggedIn || !userRole) {
    window.location.href = 'index.html';
}

// Elemen-elemen DOM
const adminPanel = document.getElementById('adminPanel');
const userRoleBadge = document.getElementById('userRole');
const logoutBtn = document.getElementById('logoutBtn');
const addImageBtn = document.getElementById('addImageBtn');
const imageUrlInput = document.getElementById('imageUrl');
const imageFileInput = document.getElementById('imageFile');
const uploadFileBtn = document.getElementById('uploadFileBtn');
const galleryGrid = document.getElementById('galleryGrid');
const emptyMessage = document.getElementById('emptyMessage');
const imageModal = document.getElementById('imageModal');
const modalImage = document.getElementById('modalImage');
const modalClose = document.querySelector('.modal-close');
const zoomInBtn = document.getElementById('zoomIn');
const zoomOutBtn = document.getElementById('zoomOut');
const resetZoomBtn = document.getElementById('resetZoom');

// Variabel untuk zoom
let currentZoom = 1;
let isPinching = false;
let initialDistance = 0;

// Tampilkan role user di navbar
userRoleBadge.textContent = userRole === 'admin' ? '👤 Admin' : '👤 User';

// Tampilkan admin panel jika role admin
if (userRole === 'admin') {
    adminPanel.style.display = 'block';
}

// Fungsi untuk mendapatkan gambar dari localStorage
function getImages() {
    const images = localStorage.getItem('galleryImages');
    return images ? JSON.parse(images) : [];
}

// Fungsi untuk menyimpan gambar ke localStorage
function saveImages(images) {
    localStorage.setItem('galleryImages', JSON.stringify(images));
}

// Fungsi untuk menampilkan gallery
function displayGallery() {
    const images = getImages();
    galleryGrid.innerHTML = '';
    
    if (images.length === 0) {
        emptyMessage.style.display = 'block';
        return;
    }
    
    emptyMessage.style.display = 'none';
    
    images.forEach((imageUrl, index) => {
        const galleryItem = document.createElement('div');
        galleryItem.className = 'gallery-item';
        
        const img = document.createElement('img');
        img.src = imageUrl;
        img.alt = `Gallery Image ${index + 1}`;
        img.addEventListener('click', () => openModal(imageUrl));
        
        galleryItem.appendChild(img);
        
        // Tambahkan tombol delete jika admin
        if (userRole === 'admin') {
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.textContent = '🗑️ Hapus';
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                deleteImage(index);
            });
            galleryItem.appendChild(deleteBtn);
        }
        
        galleryGrid.appendChild(galleryItem);
    });
}

// Fungsi untuk menambah gambar dari URL (hanya admin)
function addImage() {
    const imageUrl = imageUrlInput.value.trim();
    
    if (!imageUrl) {
        alert('Silakan masukkan URL gambar!');
        return;
    }
    
    // Validasi URL
    if (!isValidUrl(imageUrl)) {
        alert('URL tidak valid! Pastikan URL benar.');
        return;
    }
    
    const images = getImages();
    images.push(imageUrl);
    saveImages(images);
    
    imageUrlInput.value = '';
    displayGallery();
    
    alert('✅ Gambar berhasil ditambahkan!');
}

// Fungsi untuk upload gambar dari file local (hanya admin)
function uploadImage() {
    const file = imageFileInput.files[0];
    
    if (!file) {
        alert('Silakan pilih gambar terlebih dahulu!');
        return;
    }
    
    // Validasi tipe file
    if (!file.type.startsWith('image/')) {
        alert('File yang dipilih bukan gambar!');
        return;
    }
    
    // Validasi ukuran file (maksimal 5MB)
    if (file.size > 5 * 1024 * 1024) {
        alert('Ukuran gambar terlalu besar! Maksimal 5MB.');
        return;
    }
    
    // Baca file sebagai base64
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const base64Image = e.target.result;
        
        const images = getImages();
        images.push(base64Image);
        saveImages(images);
        
        // Reset input file
        imageFileInput.value = '';
        displayGallery();
        
        alert('✅ Gambar berhasil diupload!');
    };
    
    reader.onerror = function() {
        alert('❌ Gagal membaca file gambar!');
    };
    
    reader.readAsDataURL(file);
}

// Fungsi untuk menghapus gambar (hanya admin)
function deleteImage(index) {
    if (confirm('Apakah Anda yakin ingin menghapus gambar ini?')) {
        const images = getImages();
        images.splice(index, 1);
        saveImages(images);
        displayGallery();
        
        alert('✅ Gambar berhasil dihapus!');
    }
}

// Fungsi untuk validasi URL
function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

// Fungsi untuk membuka modal preview
function openModal(imageUrl) {
    modalImage.src = imageUrl;
    currentZoom = 1;
    modalImage.style.transform = `scale(${currentZoom})`;
    imageModal.classList.add('show');
    document.body.style.overflow = 'hidden';
}

// Fungsi untuk menutup modal
function closeModal() {
    imageModal.classList.remove('show');
    document.body.style.overflow = 'auto';
}

// Fungsi zoom in
function zoomIn() {
    currentZoom += 0.2;
    if (currentZoom > 5) currentZoom = 5;
    modalImage.style.transform = `scale(${currentZoom})`;
}

// Fungsi zoom out
function zoomOut() {
    currentZoom -= 0.2;
    if (currentZoom < 0.5) currentZoom = 0.5;
    modalImage.style.transform = `scale(${currentZoom})`;
}

// Fungsi reset zoom
function resetZoom() {
    currentZoom = 1;
    modalImage.style.transform = `scale(${currentZoom})`;
}

// Fungsi untuk zoom dengan scroll (laptop/desktop)
function handleWheel(e) {
    if (imageModal.classList.contains('show')) {
        e.preventDefault();
        
        if (e.deltaY < 0) {
            // Scroll up = zoom in
            currentZoom += 0.1;
            if (currentZoom > 5) currentZoom = 5;
        } else {
            // Scroll down = zoom out
            currentZoom -= 0.1;
            if (currentZoom < 0.5) currentZoom = 0.5;
        }
        
        modalImage.style.transform = `scale(${currentZoom})`;
    }
}

// Fungsi untuk mendapatkan jarak antara dua touch points
function getDistance(touch1, touch2) {
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
}

// Fungsi untuk handle pinch zoom (mobile)
function handleTouchStart(e) {
    if (e.touches.length === 2) {
        isPinching = true;
        initialDistance = getDistance(e.touches[0], e.touches[1]);
    }
}

function handleTouchMove(e) {
    if (isPinching && e.touches.length === 2) {
        e.preventDefault();
        
        const currentDistance = getDistance(e.touches[0], e.touches[1]);
        const distanceChange = currentDistance - initialDistance;
        
        // Sesuaikan zoom berdasarkan perubahan jarak
        const zoomChange = distanceChange * 0.01;
        currentZoom += zoomChange;
        
        // Batasi zoom
        if (currentZoom > 5) currentZoom = 5;
        if (currentZoom < 0.5) currentZoom = 0.5;
        
        modalImage.style.transform = `scale(${currentZoom})`;
        
        // Update initial distance untuk pergerakan smooth
        initialDistance = currentDistance;
    }
}

function handleTouchEnd(e) {
    if (e.touches.length < 2) {
        isPinching = false;
    }
}

// Event listeners
if (userRole === 'admin') {
    addImageBtn.addEventListener('click', addImage);
    uploadFileBtn.addEventListener('click', uploadImage);
    
    imageUrlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addImage();
        }
    });
    
    // Update label saat file dipilih
    imageFileInput.addEventListener('change', (e) => {
        const fileName = e.target.files[0]?.name;
        if (fileName) {
            document.querySelector('.file-label').textContent = `📁 ${fileName}`;
        }
    });
}

logoutBtn.addEventListener('click', () => {
    if (confirm('Apakah Anda yakin ingin logout?')) {
        sessionStorage.clear();
        window.location.href = 'index.html';
    }
});

modalClose.addEventListener('click', closeModal);

imageModal.addEventListener('click', (e) => {
    if (e.target === imageModal) {
        closeModal();
    }
});

zoomInBtn.addEventListener('click', zoomIn);
zoomOutBtn.addEventListener('click', zoomOut);
resetZoomBtn.addEventListener('click', resetZoom);

// Event listener untuk scroll zoom (laptop/desktop)
modalImage.addEventListener('wheel', handleWheel, { passive: false });

// Event listeners untuk pinch zoom (mobile)
modalImage.addEventListener('touchstart', handleTouchStart, { passive: false });
modalImage.addEventListener('touchmove', handleTouchMove, { passive: false });
modalImage.addEventListener('touchend', handleTouchEnd);

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (imageModal.classList.contains('show')) {
        if (e.key === 'Escape') {
            closeModal();
        } else if (e.key === '+' || e.key === '=') {
            zoomIn();
        } else if (e.key === '-') {
            zoomOut();
        } else if (e.key === '0') {
            resetZoom();
        }
    }
});

// Inisialisasi: tampilkan gallery saat halaman dimuat
displayGallery();

// Tambahkan beberapa gambar default jika localStorage kosong (opsional)
if (getImages().length === 0 && userRole === 'admin') {
    const defaultImages = [
        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500',
        'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=500',
        'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=500',
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500'
    ];
    saveImages(defaultImages);
    displayGallery();
}