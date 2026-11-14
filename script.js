// ====== Alamat gambar ======
const FOTO = {
  keputusan:    "gambar/keputusan.png",
  ngatur:       "gambar/ngatur.png",
  mengingatkan: "gambar/mengingatkan.png",   
  masjid:       "gambar/masjid.png"    
};

const warnaFoto = {
  keputusan: "#6b7280", ngatur: "#d98e4f",
  mengingatkan: "#4d7db3", masjid: "#9a7fc0"
};
function placeholder(warna) {
  return "data:image/svg+xml;utf8," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${warna}"/>
     <circle cx="50" cy="38" r="17" fill="#fff" fill-opacity=".85"/>
     <path d="M14 100c0-24 16-38 36-38s36 14 36 38z" fill="#fff" fill-opacity=".85"/></svg>`);
}
function pasangFoto(img, kunci) {
  img.onerror = () => { img.onerror = null; img.src = placeholder(warnaFoto[kunci]); };
  img.src = FOTO[kunci] || placeholder(warnaFoto[kunci]);
}

const ALUR = {
  yes: {
    badge: "Jawaban: YES",
    langkah: [
      { teks: "INFOKAN MASJID<br>TERDEKAT", foto: "masjid", warna: "var(--ungu)",
        game: true,
        pesanGame: "Ada kotak amal di masjidnya... coba diambil!",
        pesan: "Maling kotak amal gagal 100%. Masjid terdekat sudah diinfokan." }
    ]
  },
  no: {
    badge: "Jawaban: NO",
    langkah: [
      { teks: "NGATUR LUWH!", foto: "ngatur", warna: "var(--peach)",
        pesan: "Ngatur luwh!" },
      { teks: "SEKEDAR<br>MENGINGATKAN", foto: "mengingatkan", warna: "var(--biru)",
        pesan: "Sekedar mengingatkan." },
      { teks: "INFOKAN MASJID<br>TERDEKAT", foto: "masjid", warna: "var(--ungu)",
        pesan: "Infokan masjid terdekat." }
    ]
  }
};

const $ = id => document.getElementById(id);
const layarTanya = $("layarTanya");
const layarAlur  = $("layarAlur");
const jalur      = $("jalur");
const badge      = $("badge");
const status     = $("status");

document.querySelectorAll("img[data-foto]").forEach(img => pasangFoto(img, img.dataset.foto));


const modalTangkep = $("modalTangkep");
const tutupTangkep = $("tutupTangkep");

function bukaPopup(onTutup) {
  modalTangkep.hidden = false;
  tutupTangkep.focus();
  tutupTangkep.onclick = () => {
    modalTangkep.hidden = true;
    onTutup();
  };
}


const modal   = $("modalGame");
const arena   = $("arena");
const kotak   = $("gKotak");
const gInfo   = $("gInfo");
const gBar    = $("gBar");
const gPesan  = $("gPesan");

const MAX_PERCOBAAN = 3;
const TARGET_KETUK  = 5;
const WAKTU_MS      = 8000;
const ALASAN_GAGAL = [
  "Ketahuan pak ustad jir."
];

function pindahKotak() {
  const maxX = arena.clientWidth  - kotak.offsetWidth  - 6;
  const maxY = arena.clientHeight - kotak.offsetHeight - 6;
  kotak.style.left = Math.max(0, Math.random() * maxX) + "px";
  kotak.style.top  = Math.max(0, Math.random() * maxY) + "px";
}

function bukaGame(onSelesai) {
  let percobaan = 0, ketuk = 0, timer = null;

  modal.hidden = false;

  function mulaiRonde() {
    ketuk = 0;
    gBar.style.width = "0%";
    gBar.classList.remove("gagal");
    gPesan.textContent = "";
    gInfo.textContent = `Percobaan ${percobaan + 1}/${MAX_PERCOBAAN}. Ketuk kotaknya ${TARGET_KETUK}x sebelum waktu habis!`;
    kotak.disabled = false;
    pindahKotak();
    timer = setTimeout(() => gagal("Waktu habis, kotaknya kabur duluan. 🏃"), WAKTU_MS);
  }

 
  function selesaiGame() {
    gInfo.textContent = "HASIL AKHIR: GAGAL. Tingkat keberhasilan: 0%.";
    setTimeout(() => {
      modal.hidden = true;
      bukaPopup(onSelesai);
    }, 1500);
  }

  
  function gagal(alasan) {
    clearTimeout(timer);
    kotak.disabled = true;
    gBar.style.width = "100%";
    gBar.classList.add("gagal");
    gPesan.textContent = "GAGAL! " + alasan;
    percobaan++;

    if (percobaan < MAX_PERCOBAAN) {
      setTimeout(mulaiRonde, 1600);
    } else {
      selesaiGame();
    }
  }

 
  function berhasilTapiKetangkep() {
    clearTimeout(timer);
    kotak.disabled = true;
    gBar.style.width = "100%";
    gBar.classList.add("gagal");
    gPesan.textContent = "Berhasil ngambil... eh, ketangkep! " +
      ALASAN_GAGAL[Math.floor(Math.random() * ALASAN_GAGAL.length)];
    selesaiGame();
  }

  kotak.onpointerenter = () => { if (!kotak.disabled && Math.random() < 0.4) pindahKotak(); };
  kotak.onclick = () => {
    ketuk++;
    gBar.style.width = Math.min(99, (ketuk / TARGET_KETUK) * 99) + "%";
    if (ketuk >= TARGET_KETUK) {
      berhasilTapiKetangkep();
    } else {
      pindahKotak();
    }
  };

  mulaiRonde();
}

function tampilkanAlur(kunci) {
  const data = ALUR[kunci];
  jalur.innerHTML = "";
  badge.textContent = data.badge;
  badge.className = "badge " + kunci;

  const daftar = [
    { tipe: "pill", teks: "START", pesan: "Mulai. Tekan tombol yang berdenyut." },
    ...data.langkah.map(l => ({ ...l, tipe: "kartu" })),
    { tipe: "pill", teks: "END", pesan: "Selesai! Kamu bisa ganti jawaban kalau mau coba jalur lain." }
  ];

  const tombol = [];
  const panah  = [];

  daftar.forEach((n, i) => {
    const b = document.createElement("button");
    b.disabled = true;

    if (n.tipe === "pill") {
      b.className = "pill";
      b.textContent = n.teks;
    } else {
      b.className = "kartu";
      b.style.setProperty("--warna", n.warna);
      b.innerHTML = `<span class="foto"><img alt=""></span><span class="cap">${n.teks}</span>`;
      pasangFoto(b.querySelector("img"), n.foto);
    }

    const selesaikan = () => {
      b.classList.remove("siap");
      b.classList.add("selesai");
      b.disabled = true;
      if (panah[i - 1]) panah[i - 1].classList.add("on");
      status.textContent = n.pesan;
      const berikut = tombol[i + 1];
      if (berikut) { berikut.disabled = false; berikut.classList.add("siap"); }
    };

    b.addEventListener("click", () => {
      if (n.game) {
        status.textContent = n.pesanGame;
        bukaGame(selesaikan);   
      } else {
        selesaikan();
      }
    });

    tombol.push(b);
    jalur.appendChild(b);

    if (i < daftar.length - 1) {
      const p = document.createElement("span");
      p.className = "panah";
      panah.push(p);
      jalur.appendChild(p);
    }
  });

  tombol[0].disabled = false;
  tombol[0].classList.add("siap");
  status.textContent = "Tekan START untuk memulai.";
}


document.querySelectorAll("[data-jalur]").forEach(b => {
  b.addEventListener("click", () => {
    tampilkanAlur(b.dataset.jalur);
    layarTanya.hidden = true;
    layarAlur.hidden = false;
  });
});

$("kembali").addEventListener("click", () => {
  layarAlur.hidden = true;
  layarTanya.hidden = false;
});