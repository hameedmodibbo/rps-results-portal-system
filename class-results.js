import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL = 'https://xxyinaiwrdcnuzwcieum.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_ON2BhTe4y2NGLKsJ0KPFjA_5waq9ECt';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Get class info from localStorage
const classId = localStorage.getItem("selectedClassId");
const className = localStorage.getItem("selectedClassName");

const h1 = document.querySelector("h1");
if (!classId) {
  alert("No class selected!");
  window.location.href = "dashboard.html";
} else {
  h1.textContent = `${className} Results`;
}

// DOM Elements
const termSelect = document.getElementById("term-select");
const tbody = document.querySelector("tbody");
const studentModal = document.getElementById("studentModal");
const modalStudentName = document.getElementById("modalStudentName");
const modalContent = document.getElementById("modalContent");
const closeModal = document.getElementById("closeModal");
const closeModalBtn = document.getElementById("closeModalBtn");

let studentsGlobal = [];

// ---------------- AUTH GUARD ----------------
async function checkAuth() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) window.location.href = "login.html";
}

checkAuth();

// ---------------- FETCH & RENDER ----------------
async function fetchStudents(term = 1) {
  if (!classId) return [];
  const { data, error } = await supabase
    .from("students")
    .select("id, full_name, total_score")
    .eq("class_id", classId)
    .eq("term", term)
    .order("total_score", { ascending: false });

  if (error) {
    console.error("Error fetching students:", error);
    return [];
  }

  return data;
}

function getOrdinal(n) {
  if (n % 10 === 1 && n % 100 !== 11) return "st";
  if (n % 10 === 2 && n % 100 !== 12) return "nd";
  if (n % 10 === 3 && n % 100 !== 13) return "rd";
  return "th";
}

async function renderStudents(term = 1) {
  tbody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-slate-500 dark:text-slate-400">Loading...</td></tr>`;
  studentsGlobal = await fetchStudents(term);
  tbody.innerHTML = "";

  studentsGlobal.forEach((student, index) => {
    const avg = ((student.total_score / 600) * 100).toFixed(1);
    const position = index + 1;
    const initials = student.full_name.split(" ").map(n => n[0]).join("");

    tbody.insertAdjacentHTML(
      "beforeend",
      `<tr class="bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group">
        <td class="px-6 py-4 font-medium text-slate-900 dark:text-white whitespace-nowrap">
          <div class="flex items-center gap-3">
            <div class="size-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xs font-bold">
              ${initials}
            </div>
            ${student.full_name}
          </div>
        </td>
        <td class="px-6 py-4">${student.total_score} <span class="text-slate-400 text-xs ml-1">/ 600</span></td>
        <td class="px-6 py-4">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
            ${avg}%
          </span>
        </td>
        <td class="px-6 py-4 font-semibold text-slate-900 dark:text-white">${position}${getOrdinal(position)}</td>
        <td class="px-6 py-4 text-right">
          <button class="view-result-btn text-primary hover:text-white border border-primary/30 hover:bg-primary focus:ring-4 focus:outline-none focus:ring-primary/30 font-medium rounded-lg text-xs px-3 py-1.5 text-center transition-all inline-flex items-center gap-1" data-id="${student.id}">
            View Result
          </button>
        </td>
      </tr>`
    );
  });
}

// ---------------- TERM CHANGE ----------------
termSelect.addEventListener("change", e => renderStudents(parseInt(e.target.value)));

// ---------------- MODAL ----------------
async function openStudentModal(studentId) {
  const { data: results, error } = await supabase
    .from("results")
    .select("subject, score, total_marks")
    .eq("student_id", studentId);

  if (error) return console.error(error);

  const { data: student } = await supabase
    .from("students")
    .select("full_name")
    .eq("id", studentId)
    .single();

  modalStudentName.textContent = student.full_name;
  modalContent.innerHTML = "";

  results.forEach(item => {
    const percent = ((item.score / item.total_marks) * 100).toFixed(1);
    modalContent.insertAdjacentHTML(
      "beforeend",
      `<div class="flex justify-between text-slate-900 dark:text-white">
        <span>${item.subject}</span>
        <span>${item.score} / ${item.total_marks} (${percent}%)</span>
      </div>`
    );
  });

  studentModal.classList.remove("hidden");
  studentModal.classList.add("flex");
}

function hideModal() {
  studentModal.classList.add("hidden");
  studentModal.classList.remove("flex");
}

closeModal.addEventListener("click", hideModal);
closeModalBtn.addEventListener("click", hideModal);

// Close modal on clicking outside content
studentModal.addEventListener("click", e => {
  if (e.target === studentModal) hideModal();
});

// ---------------- DELEGATE BUTTON CLICK ----------------
tbody.addEventListener("click", e => {
  const btn = e.target.closest("button");
  if (!btn || !btn.classList.contains("view-result-btn")) return;
  const studentId = btn.dataset.id;
  openStudentModal(studentId);
});

// ---------------- INITIAL RENDER ----------------
renderStudents(parseInt(termSelect.value)); 
