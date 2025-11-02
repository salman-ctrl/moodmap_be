import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const emotionLexicon = {
  senang: [
    "senang", "bahagia", "gembira", "suka", "cinta", "sukses", "hebat", "bagus",
    "mantap", "keren", "indah", "cantik", "lucu", "seru", "asyik", "wow", "yeay",
    "berhasil", "luar biasa", "sempurna", "terbaik", "amazing", "awesome", "puas", "baik"
  ],
  sedih: [
    "sedih", "duka", "kecewa", "gagal", "hancur", "patah hati", "menangis",
    "menyakitkan", "berat", "sulit", "susah", "buruk", "jelek", "payah", "hilang", "sendiri"
  ],
  marah: [
    "marah", "kesal", "benci", "jengkel", "dongkol", "sebel", "menyebalkan",
    "menjijikkan", "bangsat", "sialan", "bodoh", "jahat", "tolol", "idiot", "brengsek", "emosi"
  ],
  takut: [
    "takut", "cemas", "khawatir", "was-was", "panik", "ngeri", "seram",
    "bahaya", "risau", "gelisah", "tegang", "nervous", "takutan", "deg-degan"
  ],
  jijik: [
    "jijik", "muak", "mual", "jorok", "kotor", "najis", "menjijikkan", "geli", "eneg"
  ],
  terkejut: [
    "terkejut", "kaget", "shock", "surprising", "tidak terduga", "mendadak", "astaga", "wah"
  ]
};

const contextLexicon = {
  hubungan_romantis: [
    "pacar", "mantan", "gebetan", "cinta", "putus", "pdkt", "doi", "sayang",
    "pacaran", "jadian", "selingkuh", "patah hati", "bucin", "nembak", "ditolak",
    "anniversary", "valentine", "kangen", "rindu", "LDR"
  ],
  pertemanan: [
    "teman", "sahabat", "bestie", "geng", "temen", "sobat", "kawan", "circle",
    "dijauhin", "dibully", "dikucilkan", "dikhianati", "toxic friend", "squad"
  ],
  keluarga: [
    "orang tua", "ayah", "ibu", "bapak", "mama", "papa", "kakak", "adik",
    "saudara", "keluarga", "orangtua", "anak", "keponakan", "nenek", "kakek",
    "dimarahi ortu", "mama marah", "papa marah"
  ],
  pekerjaan_akademik: [
    "kerja", "kantor", "tugas", "ujian", "kuliah", "skripsi", "thesis", "deadline",
    "bos", "atasan", "dosen", "guru", "nilai", "IPK", "resign", "PHK", "lembur",
    "magang", "interview", "project", "presentasi", "sidang", "wisuda", "kelulusan"
  ],
  kesehatan: [
    "sakit", "penyakit", "rumah sakit", "dokter", "obat", "demam", "flu",
    "covid", "positif", "negatif", "tes", "vaksin", "stress", "depresi",
    "mental health", "insomnia", "kecanduan", "diet", "gemuk", "kurus"
  ],
  finansial: [
    "uang", "gaji", "hutang", "utang", "bangkrut", "miskin", "kaya", "tabungan",
    "cicilan", "kredit", "pinjaman", "investasi", "bisnis", "usaha", "jual", "beli",
    "shopee", "tokopedia", "belanja", "boros"
  ],
  kehidupan_sosial: [
    "acara", "pesta", "ulang tahun", "ultah", "nongkrong", "hangout", "liburan",
    "traveling", "konser", "diundang", "gak diundang", "dijemput", "sendirian"
  ],
  prestasi_kegagalan: [
    "menang", "kalah", "juara", "lomba", "kompetisi", "penghargaan", "award",
    "gagal", "berhasil", "sukses", "target", "goal", "mimpi", "cita-cita"
  ]
};

// Kata penguat
const intensifiers = ["sangat", "amat", "sekali", "banget", "super", "ultra", "benar-benar"];

// 🧠 Fungsi Analisis Emosi + Konteks
function analyzeEmotion(text) {
  const lowerText = text.toLowerCase();
  const words = lowerText.split(/\s+/).filter(w => w.length > 0);

  // Deteksi Emosi Utama
  const emotionScores = {
    senang: 0,
    sedih: 0,
    marah: 0,
    takut: 0,
    jijik: 0,
    terkejut: 0
  };

  let totalEmotionWords = 0;
  let matchedKeywords = [];

  let intensifierCount = 0;
  intensifiers.forEach(intensifier => {
    if (lowerText.includes(intensifier)) intensifierCount++;
  });
  let multiplier = intensifierCount > 0 ? 1.5 : 1;

  for (const [emotion, keywords] of Object.entries(emotionLexicon)) {
    for (const keyword of keywords) {
      const regex = new RegExp("\\b" + keyword + "\\b", "gi");
      const matches = lowerText.match(regex);
      if (matches) {
        const count = matches.length;
        emotionScores[emotion] += count * multiplier;
        totalEmotionWords += count;
        matchedKeywords.push(...matches);
      }
    }
  }

  const threshold = 1;
  const detectedEmotions = Object.entries(emotionScores)
    .filter(([_, score]) => score >= threshold)
    .sort((a, b) => b[1] - a[1])
    .map(([emotion]) => emotion);

  if (detectedEmotions.length === 0) detectedEmotions.push("netral");

  // Deteksi Konteks
  const contextScores = {};
  let detectedContexts = [];

  for (const [context, keywords] of Object.entries(contextLexicon)) {
    let score = 0;
    for (const keyword of keywords) {
      const regex = new RegExp("\\b" + keyword + "\\b", "gi");
      const matches = lowerText.match(regex);
      if (matches) {
        score += matches.length;
      }
    }
    if (score > 0) {
      contextScores[context] = score;
    }
  }

  detectedContexts = Object.entries(contextScores)
    .sort((a, b) => b[1] - a[1])
    .map(([ctx]) => ctx);

  if (detectedContexts.length === 0) detectedContexts.push("umum");

  // Hitung confidence
  let confidence = 50;
  if (totalEmotionWords > 0) {
    const base = Math.min((totalEmotionWords / Math.max(words.length, 1)) * 100, 40);
    const bonus = Math.min(totalEmotionWords * 5 + intensifierCount * 10, 40);
    confidence = Math.min(base + bonus + 30, 98);
  }

  return {
    emotions: detectedEmotions,
    contexts: detectedContexts,
    confidence: confidence.toFixed(2),
    scores: emotionScores,
    contextScores,
    details: {
      totalWords: words.length,
      emotionWords: totalEmotionWords,
      matchedKeywords,
      hasIntensifier: intensifierCount > 0
    }
  };
}

// 🎯 Feedback Kontekstual (Emosi + Konteks)
const contextualFeedbacks = {
  // SENANG
  "senang-hubungan_romantis": [
    "Wah lagi jatuh cinta nih kayaknya! 💕 Syukurin hubunganmu yang indah ya!",
    "Bahagia sama doi emang beda ya rasanya ☺️ Semoga langgeng terus!",
    "Love is in the air! 💖 Jaga terus kebahagiaan kalian berdua ya!"
  ],
  "senang-pertemanan": [
    "Teman sejati emang bikin hidup lebih berwarna 🌈 Syukurin circle positifmu!",
    "Circle yang supportive itu harta karun! 🎉 Jaga terus pertemanan kalian ya!",
    "Teman yang bikin happy gini langka loh 🤗 Lucky you!"
  ],
  "senang-keluarga": [
    "Keluarga yang harmonis itu berkah banget! 👨‍👩‍👧‍👦 Alhamdulillah ya!",
    "Momen bersama keluarga emang ga tergantikan 💛 Nikmati waktu bersama mereka!",
    "Family time yang berkualitas bikin hidup lebih bermakna ✨"
  ],
  "senang-pekerjaan_akademik": [
    "Kerja keras kamu membuahkan hasil! 🎓 Bangga sama pencapaianmu!",
    "Selamat atas kesuksesanmu! 🏆 Terus semangat berkarya ya!",
    "Target tercapai! 📈 Kamu keren banget, pertahankan terus!"
  ],
  "senang-prestasi_kegagalan": [
    "Achievement unlocked! 🏅 Kamu hebat, terus kejar mimpimu!",
    "Kerja keras ga pernah mengkhianati hasil! 💪 Selamat ya!",
    "Victory is yours! 🎊 Nikmati momen keberhasilanmu!"
  ],

  // SEDIH
  "sedih-hubungan_romantis": [
    "Patah hati emang berat 💔 Tapi ingat, ini bukan akhir segalanya. Kamu akan baik-baik saja.",
    "Sakit hati karena cinta itu wajar 😢 Luangkan waktu untuk healing, jangan buru-buru move on.",
    "Percaya deh, ada yang lebih baik menantimu 🌤️ Untuk sekarang, prioritaskan dirimu sendiri dulu."
  ],
  "sedih-pertemanan": [
    "Dikhianati teman emang nyesek banget 😔 Tapi ini kesempatan filter circle kamu.",
    "Ga semua orang pantas jadi teman dekat 💙 Take your time untuk healing ya.",
    "Teman sejati ga akan ninggalin kamu 🤝 Yang pergi berarti bukan untuk kamu."
  ],
  "sedih-keluarga": [
    "Masalah keluarga emang kompleks 😞 Coba komunikasi baik-baik, semoga cepat membaik.",
    "Keluarga itu complicated, tapi tetap keluarga 💙 Semoga situasinya segera membaik.",
    "Sabar ya menghadapi ini 🤗 Kadang waktu yang bisa menyembuhkan."
  ],
  "sedih-pekerjaan_akademik": [
    "Gagal itu bukan akhir, tapi awal yang baru 📚 Evaluasi dan coba lagi!",
    "Ga semua usaha langsung berhasil 💪 Ini proses pembelajaran, terus berjuang!",
    "Setback is setup for comeback! 🚀 Kamu pasti bisa bangkit lagi."
  ],

  // MARAH
  "marah-hubungan_romantis": [
    "Pacar bikin kesal? 😤 Tenang dulu, tarik napas. Komunikasi itu kunci!",
    "Emosi di hubungan itu wajar, tapi jangan sampai toxic ya 🔥 Bicarain baik-baik.",
    "Kalau marah, jangan ambil keputusan dulu ⚠️ Dinginkan kepala, baru bicara."
  ],
  "marah-pertemanan": [
    "Teman bikin dongkol? 😡 Mending luapkan dengan cara sehat daripada dipendam.",
    "Konflik pertemanan itu normal 🤷 Yang penting cara selesainnya gimana.",
    "Ga semua teman bisa sefrekuensi 💭 Pilih battle yang worth it aja."
  ],
  "marah-keluarga": [
    "Marah sama keluarga itu tricky 😤 Tapi ingat, mereka tetap keluarga. Coba tenangkan diri dulu.",
    "Konflik keluarga emang paling berat 😞 Tapi komunikasi tetap penting ya.",
    "Tarik napas, hitung sampai 10 🧘 Keluarga itu permanen, jangan sampai nyesel."
  ],
  "marah-pekerjaan_akademik": [
    "Kerja/kuliah bikin stress? 😤 Break sebentar, jangan sampai burnout.",
    "Pressure di tempat kerja/kampus itu real 📊 Jangan lupa self-care!",
    "Kalau udah mentok, istirahat dulu 🌴 Produktivitas butuh balance."
  ],

  // TAKUT/CEMAS
  "takut-pekerjaan_akademik": [
    "Gugup menghadapi ujian/presentasi? 😰 Persiapan terbaik adalah obat kecemasan!",
    "Deg-degan itu tandanya kamu care 💙 Tarik napas, kamu udah siap kok!",
    "Anxiety sebelum deadline itu normal 📝 Break down tasknya jadi lebih kecil ya!"
  ],
  "takut-kesehatan": [
    "Cemas soal kesehatan? 😨 Konsultasi ke profesional adalah langkah terbaik.",
    "Kesehatan fisik dan mental sama pentingnya 💚 Jangan ragu cari bantuan ya.",
    "Panik itu wajar, tapi jangan biarkan overthinking menguasai 🧠"
  ],
  "takut-hubungan_romantis": [
    "Takut disakiti lagi? 💔 Itu wajar. Healing dulu, ga perlu buru-buru.",
    "Trauma masa lalu itu nyata 😔 Take your time untuk percaya lagi.",
    "Ga semua hubungan akan sama 💙 Tapi self-love tetap nomor satu!"
  ],

  // DEFAULT per emosi (kalau konteks umum)
  "senang-umum": [
    "Kamu tampak bahagia hari ini! 😊 Pertahankan energi positifmu!",
    "Vibes positif detected! ✨ Semoga harimu terus menyenangkan!",
    "Good mood is contagious! 🌟 Teruskan semangat baik ini!"
  ],
  "sedih-umum": [
    "Kelihatannya kamu sedang down 😔 It's okay to not be okay.",
    "Semoga besok jadi hari yang lebih baik 🌤️ Hang in there!",
    "Kamu ga sendiri kok 💙 Luangkan waktu untuk dirimu sendiri ya."
  ],
  "marah-umum": [
    "Ada yang bikin kesal ya 😡 Tarik napas dulu, tenangkan pikiran.",
    "Emosi itu wajar, tapi jangan biarkan ia menguasaimu 🔥",
    "Luapkan dengan cara sehat ya 🎧 Tulis, lari, atau dengarin musik."
  ],
  "takut-umum": [
    "Sepertinya kamu sedang cemas 😨 Cobalah teknik pernapasan.",
    "Rasa takut itu manusiawi 💙 Kamu tidak sendiri.",
    "Apapun yang kamu hadapi, kamu lebih kuat dari yang kamu kira 💪"
  ],
  "jijik-umum": [
    "Rasa jijik bisa jadi alarm dari tubuh 🚨",
    "Menjauhlah dari hal yang bikin ga nyaman 🛑"
  ],
  "terkejut-umum": [
    "Wah, ada surprise! 😲",
    "Hidup penuh kejutan ya! ✨ Semoga yang baik-baik!"
  ],
  "netral-umum": [
    "Kamu tampak tenang hari ini 😌",
    "Santai mode on 🌿 Nikmati ketenangan ini!"
  ]
};

// 🧩 Endpoint Analisis
app.post("/analyze", (req, res) => {
  try {
    const { text } = req.body;
    if (!text || text.trim() === "") {
      return res.status(400).json({ error: "Teks tidak boleh kosong." });
    }

    const result = analyzeEmotion(text);

    // Generate feedback berdasarkan emosi + konteks
    const feedbackList = [];
    
    for (const emotion of result.emotions) {
      for (const context of result.contexts) {
        const key = `${emotion}-${context}`;
        const feedbackArray = contextualFeedbacks[key] || contextualFeedbacks[`${emotion}-umum`] || [];
        
        if (feedbackArray.length > 0) {
          const message = feedbackArray[Math.floor(Math.random() * feedbackArray.length)];
          feedbackList.push({
            emotion,
            context,
            message,
            key
          });
        }
      }
    }

    res.json({
      emotions: result.emotions,
      contexts: result.contexts,
      confidence: result.confidence,
      scores: result.scores,
      contextScores: result.contextScores,
      feedbacks: feedbackList,
      details: result.details,
      method: "Contextual Multi-label Emotion Analysis"
    });
  } catch (error) {
    console.error("Error analyzing text:", error.message);
    res.status(500).json({ error: error.message });
  }
});

// 🏠 Endpoint root
app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "Contextual Emotion Analysis API - Detects emotion + context",
    usage: "POST /analyze { text: '...' }",
    features: [
      "Multi-label emotion detection",
      "Context-aware analysis (relationship, work, health, etc)",
      "Personalized feedback based on emotion + context"
    ]
  });
});

// 🚀 Jalankan server
app.listen(process.env.PORT || 3000, () => {
  console.log(`✅ Server running on http://localhost:${process.env.PORT || 3000}`);
  console.log(`✅ Mode: Contextual Multi-label Emotion Detection`);
  console.log(`✅ Features: Emotion + Context Analysis with Personalized Feedback`);
});