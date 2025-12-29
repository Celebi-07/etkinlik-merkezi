// 1. HAFIZA VE VERİ YÖNETİMİ
const defaultEvents = [
    { id: 1, type: "araba", title: "İstanbul Gece Drifti", price: 500, city: "İstanbul", venue: "Olimpiyat Pisti", date: "12 Temmuz 2026", organizer: "Drift Akademi", image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800" },
    { id: 2, type: "motosiklet", title: "Ege Motor Festivali", price: 350, city: "İzmir", venue: "Urla Alanı", date: "24 Ağustos 2026", organizer: "İzmir Rider", image: "https://sbkmotor.com.tr/dimg/blog/65997cdcaf632.jpg" },
    { id: 3, type: "araba", title: "Ankara Drag Yarışları", price: 450, city: "Ankara", venue: "Yenimahalle Pisti", date: "15 Eylül 2026", organizer: "Başkent Yarış", image: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=800" }
];

const savedEvents = JSON.parse(localStorage.getItem('userAddedEvents')) || [];
let events = [...defaultEvents, ...savedEvents];
let currentQty = 1;
let newEventImageBase64 = ""; 

// 2. SAYFA YÜKLENDİĞİNDE ÇALIŞACAKLAR
document.addEventListener('DOMContentLoaded', () => {
    displayEvents(events);
    renderAuthUI();
});

// 3. ETKİNLİKLERİ EKRANA BASMA (GÖRSEL LİSTE)
function displayEvents(data) {
    const container = document.getElementById('event-list');
    if(!container) return;
    container.innerHTML = data.map(event => `
        <div class="bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-800 p-3 shadow-xl hover:border-orange-600 transition">
            <img src="${event.image}" class="w-full h-52 object-cover rounded-2xl mb-4">
            <div class="px-2 text-center">
                <p class="text-[9px] text-orange-500 font-bold uppercase mb-1">📍 ${event.city}</p>
                <h3 class="text-xl font-black mb-4 italic uppercase tracking-tighter truncate">${event.title}</h3>
                <button onclick="handleDetailClick(${event.id})" class="w-full bg-white text-black font-bold py-3 rounded-xl hover:bg-orange-600 hover:text-white transition uppercase text-xs">Detayları Gör</button>
            </div>
        </div>
    `).join('');
}

// 4. DETAY MODALI VE HARİTA SİSTEMİ
function handleDetailClick(id) {
    const user = JSON.parse(localStorage.getItem('user'));
    if(!user) return window.location.href = 'giris.html';
    
    const event = events.find(e => e.id == id);
    if(!event) return;
    
    // Bilgileri Doldur
    document.getElementById('modal-title').innerText = event.title;
    document.getElementById('modal-img').src = event.image;
    document.getElementById('modal-location').innerText = event.city + (event.venue ? " / " + event.venue : "");
    document.getElementById('modal-date').innerText = event.date;
    document.getElementById('modal-price').innerText = event.price;

    // Harita Butonu Ayarı
    const mapBtn = document.getElementById('modal-map');
    if(mapBtn) {
        mapBtn.onclick = () => {
            const query = encodeURIComponent(`${event.city} ${event.venue || ""}`);
            window.open(`https://www.google.com/maps/search/${query}`, '_blank');
        };
    }

    // Satın Alma Butonları
    const bakiyeButonu = document.getElementById('modal-pay-balance');
    if (bakiyeButonu) bakiyeButonu.onclick = () => buyTicket(event.title, event.price, event.date);

    const kartliOdemeButonu = document.getElementById('modal-pay-card');
    if (kartliOdemeButonu) {
        kartliOdemeButonu.onclick = (e) => {
            e.preventDefault();
            const adet = document.getElementById('ticket-qty').innerText;
            window.location.href = `odeme.html?title=${encodeURIComponent(event.title)}&price=${event.price}&date=${encodeURIComponent(event.date)}&qty=${adet}`;
        };
    }

    document.getElementById('event-modal').classList.remove('hidden');
}

// 5. YENİ ETKİNLİK EKLEME (HARİTA VE RESİM DESTEKLİ)
function selectLocationFromMap() {
    document.getElementById('map-modal').classList.remove('hidden');
}

function closeMapModal() {
    document.getElementById('map-modal').classList.add('hidden');
}

function searchAndMark() {
    const searchVal = document.getElementById('map-search-input').value;
    if(!searchVal) return alert("Lütfen bir yer adı yazın!");
    document.getElementById('new-city').value = searchVal;
    document.getElementById('map-placeholder').innerHTML = `<p class="text-orange-500 font-bold">📍 ${searchVal.toUpperCase()} SEÇİLDİ</p>`;
    closeMapModal();
}

function previewNewEventImage(input) {
    const file = input.files[0];
    if (file) {
        document.getElementById('new-event-file-name').innerText = file.name;
        const reader = new FileReader();
        reader.onload = (e) => { newEventImageBase64 = e.target.result; };
        reader.readAsDataURL(file);
    }
}

function addNewEvent() {
    const title = document.getElementById('new-title').value;
    const price = document.getElementById('new-price').value;
    const city = document.getElementById('new-city').value;
    const venue = document.getElementById('new-venue').value;
    const date = document.getElementById('new-date').value;
    const type = document.getElementById('new-type').value;

    if (!city || !newEventImageBase64 || !title || !price) {
        alert("Lütfen resim dahil tüm alanları doldurun!");
        return;
    }

    const newEvent = {
        id: Date.now(),
        type, title, price: parseInt(price), city, venue, date, 
        image: newEventImageBase64,
        organizer: "Kullanıcı"
    };

    events.push(newEvent);
    const currentSaved = JSON.parse(localStorage.getItem('userAddedEvents')) || [];
    currentSaved.push(newEvent);
    localStorage.setItem('userAddedEvents', JSON.stringify(currentSaved));

    displayEvents(events);
    alert("Etkinlik Yayında!");
    location.reload();
}

// 6. YARDIMCI FONKSİYONLAR (FİLTRE, MODAL, AUTH)
function filterEvents(category) {
    if(category === 'all') displayEvents(events);
    else displayEvents(events.filter(e => e.type === category));
}

function closeModal() { document.getElementById('event-modal').classList.add('hidden'); }

function changeQty(val) {
    currentQty += val;
    if (currentQty < 1) currentQty = 1;
    if (currentQty > 5) currentQty = 5;
    document.getElementById('ticket-qty').innerText = currentQty;
}

function renderAuthUI() {
    const area = document.getElementById('auth-check');
    const user = JSON.parse(localStorage.getItem('user'));
    if (!area) return;
    if (!user) {
        area.innerHTML = `<button onclick="window.location.href='giris.html'" class="bg-orange-600 px-6 py-2 rounded-full font-bold text-xs uppercase text-white">Giriş Yap</button>`;
    } else {
        area.innerHTML = `
            <div class="flex items-center gap-4 relative group cursor-pointer py-2">
                <div class="text-right hidden md:block">
                    <p class="text-[9px] text-zinc-500 font-bold uppercase tracking-tighter">Bakiye</p>
                    <p class="text-sm font-black text-orange-500">${user.balance} TL</p>
                </div>
                <div class="w-10 h-10 bg-orange-600 rounded-full flex items-center justify-center font-bold border-2 border-white overflow-hidden shadow-lg">
                    ${user.avatar ? `<img src="${user.avatar}" class="w-full h-full object-cover">` : user.name[0].toUpperCase()}
                </div>
            </div>`;
    }
}