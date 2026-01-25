import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL = "https://xxyinaiwrdcnuzwcieum.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_ON2BhTe4y2NGLKsJ0KPFjA_5waq9ECt";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);



/* ======================
   AUTH GUARD
====================== */
async function requireAuth() {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    window.location.href = "/login.html";
  }
}

requireAuth();




/* ======================
   CORE FORM ELEMENTS
====================== */
const studentNameInput = document.getElementById("studentName");
const classSelect = document.getElementById("classSelect");
const termSelect = document.getElementById("termSelect");

const saveBtn = document.getElementById("saveResultsBtn");
const cancelBtn = document.getElementById("cancelBtn");

const scoresTable = document.getElementById("scoresTable");
const grandTotalEl = document.getElementById("grandTotal");


/* ======================
   SCORE INPUTS (DYNAMIC)
====================== */
const scoreInputs = scoresTable.querySelectorAll("input[data-score]");
const totalCells = scoresTable.querySelectorAll("[data-total]");
const gradeCells = scoresTable.querySelectorAll("[data-grade]");
const remarkCells = scoresTable.querySelectorAll("[data-remark]");

/* ======================
   SUBJECT ROWS
====================== */
const subjectRows = scoresTable.querySelectorAll("tr[data-subject]");

console.log({
  studentNameInput,
  classSelect,
  termSelect,
  scoreInputs,
  subjectRows,
  grandTotalEl,
});





/* ======================
   GRADING LOGIC
====================== */
function getGradeAndRemark(total) {
  if (total >= 75) return { grade: "A", remark: "Excellent" };
  if (total >= 65) return { grade: "B", remark: "Very Good" };
  if (total >= 55) return { grade: "C", remark: "Good" };
  if (total >= 45) return { grade: "D", remark: "Fair" };
  if (total >= 40) return { grade: "E", remark: "Pass" };
  return { grade: "F", remark: "Fail" };
}

function toNumber(value) {
  return Number(value) || 0;
}


function calculateRow(row) {
  const test1Input = row.querySelector('input[data-score="test1"]');
  const test2Input = row.querySelector('input[data-score="test2"]');
  const examInput  = row.querySelector('input[data-score="exam"]');

  const totalEl  = row.querySelector("[data-total]");
  const gradeEl  = row.querySelector("[data-grade]");
  const remarkEl = row.querySelector("[data-remark]");

  const test1 = toNumber(test1Input.value);
  const test2 = toNumber(test2Input.value);
  const exam  = toNumber(examInput.value);

  const total = test1 + test2 + exam;

  totalEl.textContent = total;

  const { grade, remark } = getGradeAndRemark(total);

  gradeEl.textContent = grade;
  remarkEl.textContent = remark;
}



/* ======================
   INPUT VALIDATION
====================== */
scoreInputs.forEach((input) => {
  input.addEventListener("input", () => {
    const scoreType = input.getAttribute("data-score");
    const maxValue = scoreType === "exam" ? 60 : 20;
    const value = toNumber(input.value);

    if (value > maxValue) {
      input.value = maxValue;
    }
  });
});


/* ======================
   LIVE CALCULATION
====================== */
subjectRows.forEach((row) => {
  const inputs = row.querySelectorAll('input[data-score]');

  inputs.forEach((input) => {
    input.addEventListener("input", () => {
      calculateRow(row);
    });
  });
});


subjectRows.forEach(calculateRow);
