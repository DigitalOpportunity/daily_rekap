/* Jejak Tumbuh — konten & logika.
   Ubah CONFIG untuk konten; sambungkan AUTH ke backend Anda. */
const JejakTumbuh = (() => {
  const CONFIG = {
    org: "Panti Asuhan Muslim Surabaya",
    // Ganti dengan data nyata dari API Anda (lihat loadStats di bawah).
    stats: [
      { label: "Anak dibina", value: "9" },
      { label: "Apresiasi bulan ini", value: "1" },
      { label: "Kegiatan bulan ini", value: "1" },
      { label: "Target pribadi tercapai", value: "0 dari 0" },
    ],
    dimensions: [
      "Disiplin dan tanggung jawab",
      "Ibadah dan akhlak",
      "Pendidikan",
      "Kebersihan dan kemandirian",
      "Karakter dan hubungan sosial",
    ],
    programs: [
      "Pembinaan ibadah dan hafalan Al-Qur'an",
      "Belajar bersama dan pendampingan pendidikan",
      "Kebersihan, piket, dan latihan kemandirian",
      "Olahraga: senam pagi, futsal, berenang",
      "Sharing session dan team building",
      "Kegiatan sosial bersama masyarakat",
    ],
    events: [
      { title: "Kunjungan", date: "2026-12-16T15:00", place: "Musholla Al Ikhlas" },
    ],
  };

  // Endpoint backend Anda. Sesuaikan dengan sistem autentikasi yang dipakai.
  const AUTH = {
    googleUrl: "/api/auth/google",
    emailUrl: "/api/auth/email",
    afterLogin: "/dashboard",
  };

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function applyOrg() {
    document.querySelectorAll("[data-org]").forEach((el) => (el.textContent = CONFIG.org));
  }

  /* ---------- Landing ---------- */
  function renderLanding() {
    applyOrg();
    $("#year").textContent = new Date().getFullYear();

    $("#stats").innerHTML = CONFIG.stats
      .map((s) => `<div class="stat"><dt>${esc(s.label)}</dt><dd>${esc(s.value)}</dd></div>`)
      .join("");
    $("#dimensions").innerHTML = CONFIG.dimensions.map((d) => `<li><i></i>${esc(d)}</li>`).join("");
    $("#programs").innerHTML = CONFIG.programs.map((p) => `<li>${esc(p)}</li>`).join("");
    renderEvents(CONFIG.events);
    loadStats();
  }

  function renderEvents(events) {
    const box = $("#events");
    if (!events.length) {
      box.innerHTML = '<p class="empty">Belum ada kegiatan terjadwal.</p>';
      return;
    }
    const fmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });
    box.innerHTML = events
      .map((e) => `<article class="event"><h3>${esc(e.title)}</h3><p>${esc(fmt.format(new Date(e.date)))}<br>${esc(e.place)}</p></article>`)
      .join("");
  }

  // Contoh pengambilan statistik dari API. Jika gagal, angka bawaan CONFIG tetap tampil.
  async function loadStats() {
    try {
      const res = await fetch("/api/public/stats");
      if (!res.ok) return;
      const d = await res.json(); // { children, appreciations, events, goalsDone, goalsTotal }
      const vals = [d.children, d.appreciations, d.events, `${d.goalsDone} dari ${d.goalsTotal}`];
      document.querySelectorAll("#stats .stat dd").forEach((el, i) => (el.textContent = vals[i] ?? el.textContent));
    } catch (_) { /* endpoint belum ada: abaikan */ }
  }

  /* ---------- Sign-in ---------- */
  function initSignIn() {
    applyOrg();
    const form = $("#email-form");
    const input = $("#email");
    const msg = $("#email-msg");
    const btn = $("#btn-email");

    const show = (text, type) => { msg.textContent = text; msg.className = "msg " + (type || ""); };

    $("#btn-google").addEventListener("click", () => { window.location.href = AUTH.googleUrl; });

    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const email = input.value.trim();
      input.removeAttribute("aria-invalid");

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        input.setAttribute("aria-invalid", "true");
        show("Enter a valid email address.", "error");
        input.focus();
        return;
      }

      btn.disabled = true;
      show("Processing…");
      try {
        const res = await fetch(AUTH.emailUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        if (!res.ok) throw new Error(String(res.status));
        show("Check your email to continue. New accounts are activated after administrator approval.", "ok");
      } catch (_) {
        show("Request failed. Check your connection and try again.", "error");
      } finally {
        btn.disabled = false;
      }
    });
  }

  return { renderLanding, initSignIn, CONFIG, AUTH };
})();
