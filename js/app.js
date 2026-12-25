const $ = s => document.querySelector(s);

const services = [
  ["Career discovery", "Personalised direction based on interests and strengths."],
  ["College admissions", "Shortlisting to enrolment, in India and abroad."],
  ["Entrance exams", "Relevant tests, timelines and updates."],
  ["Internships and work", "Practical experience and job openings."],
  ["Skill development", "Industry certifications and specialised courses."],
  ["Online platform (planned)", "Career resources and guidance support."]
];
const streams = {
  Management: ["BBA, MBA, BMS, PGDM", "CAT, XAT, NMAT, MAT, SNAP"],
  Technology: ["B.Tech, M.Tech, BCA, MCA", "JEE Main, JEE Advanced, MHT-CET, BITSAT"],
  Design: ["B.Des, M.Des, B.Voc", "NIFT, NID DAT, UCEED"],
  Law: ["BA LLB, BBA LLB, LLB, LLM", "CLAT, AILET, MH CET Law"],
  Science: ["B.Sc, M.Sc", "CUET, IISER Aptitude Test, JAM"],
  Healthcare: ["B.Sc Healthcare, BPT, BOT, BMRIT", "NEET, State NEET Counselling"],
  Media: ["BJMC, BA Mass Communication, MA", "CUET, IIMC Entrance, XIC OET"]
};

$("#serviceList").innerHTML =
  services.map(([t, d]) => `<div><h3>${t}</h3>${d}</div>`).join("");
$("#stream").innerHTML =
  Object.keys(streams).map(k => `<option>${k}</option>`).join("");
function showStream() {
  const [courses, exams] = streams[$("#stream").value];
  $("#result").innerHTML = `<b>Courses:</b> ${courses}<br><b>Exams:</b> ${exams}
    <br><b>Plan B:</b> Keep one more exam, college or certification ready.`;
}
$("#stream").onchange = showStream;
showStream();

function route() {
  const id = location.hash.slice(1) || "home";
  const page = document.getElementById(id) || $("#home");
  document.querySelectorAll(".page").forEach(p => p.classList.toggle("on", p === page));
  document.querySelectorAll("nav a").forEach(a =>
    a.classList.toggle("on", a.hash === "#" + page.id));
  scrollTo(0, 0);
}
addEventListener("hashchange", route);
route();

if (CONFIG.calendarUrl.startsWith("https")) $("#calendar").href = CONFIG.calendarUrl;
else $("#calendar").hidden = true;

async function send(data) {
  const res = await fetch(CONFIG.scriptUrl,
    { method: "POST", body: new URLSearchParams(data) });
  const out = await res.json();
  if (!out.ok) throw new Error("not saved");
}

function handle(form, getData, done) {
  form.onsubmit = async e => {
    e.preventDefault();
    const button = form.querySelector("button");
    const msg = form.closest(".page").querySelector(".msg");
    button.disabled = true;
    msg.textContent = "Sending...";
    try {
      const data = getData(Object.fromEntries(new FormData(form)));
      await send(data);
      msg.textContent = done(data);
    } catch {
      msg.textContent = "Could not send. Check your internet or call +91 88755 50155.";
      button.disabled = false;
    }
  };
}

let orderId = "";
handle($("#leadForm"), d => ({ ...d, type: "lead" }),
  () => "Thank you. We will contact you soon.");

handle($("#orderForm"),
  d => {
    orderId = "OS" + Date.now();
    return { ...d, type: "order", orderId };
  },
  () => {
    const q = encodeURIComponent;
    const link = `upi://pay?pa=${q(CONFIG.upiId)}&pn=${q(CONFIG.payeeName)}` +
      `&am=${CONFIG.amount.toFixed(2)}&cu=INR&tn=${orderId}`;
    $("#pay").hidden = false;
    $("#qr").innerHTML = "";
    new QRCode($("#qr"), { text: link, width: 220, height: 220 });
    $("#amt").textContent = CONFIG.amount;
    $("#upi").textContent = CONFIG.upiId;
    $("#oid").textContent = orderId;
    $("#upiLink").href = link;
    return "Details saved. Pay below, then submit your UTR number.";
  });

handle($("#utrForm"), d => ({ ...d, type: "utr", orderId }),
  () => "UTR received. Payment will be confirmed after verification.");

$("#copy").onclick = () => navigator.clipboard.writeText(CONFIG.upiId);
