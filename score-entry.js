import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL = "https://xxyinaiwrdcnuzwcieum.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_ON2BhTe4y2NGLKsJ0KPFjA_5waq9ECt";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/* ======================
   AUTH GUARD
====================== */
async function authGuard() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    console.error("Auth error:", error);
    window.location.href = "/index.html";
    return;
  }

  if (!data.session) {
    // 🚫 Not logged in
    window.location.href = "/index.html";
    return;
  }

  // ✅ Logged in user
  console.log("Authenticated user:", data.session.user);
}
authGuard();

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
  const examInput = row.querySelector('input[data-score="exam"]');

  const totalEl = row.querySelector("[data-total]");
  const gradeEl = row.querySelector("[data-grade]");
  const remarkEl = row.querySelector("[data-remark]");

  const test1 = toNumber(test1Input.value);
  const test2 = toNumber(test2Input.value);
  const exam = toNumber(examInput.value);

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
  const inputs = row.querySelectorAll("input[data-score]");

  inputs.forEach((input) => {
    input.addEventListener("input", () => {
      calculateRow(row);
    });
  });
});

subjectRows.forEach(calculateRow);

function calculateGrandTotal() {
  let grandTotal = 0;

  totalCells.forEach((cell) => {
    grandTotal += Number(cell.textContent || 0);
  });

  grandTotalEl.textContent = grandTotal;
}

scoreInputs.forEach((input) => {
  input.addEventListener("input", () => {
    const row = input.closest("tr");
    calculateRow(row);
    calculateGrandTotal();
  });
});

/* ======================
   STUDENT INFO VALIDATION
====================== */
function validateStudentInfo() {
  const studentName = studentNameInput.value.trim();
  const classValue = classSelect.value.trim();
  const termValue = termSelect.value.trim();

  const errors = [];

  if (!studentName) {
    errors.push("Student name is required");
  }

  if (!classValue) {
    errors.push("Class selection is required");
  }

  if (!termValue) {
    errors.push("Term selection is required");
  }

  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

/* ======================
   SAVE RESULTS HANDLER
====================== */
saveBtn.addEventListener("click", async () => {
  const validation = validateStudentInfo();

  if (!validation.isValid) {
    alert("Please fill in all required fields:\n\n" + validation.errors.join("\n"));
    return;
  }

  // Proceed with saving
  try {
    const studentData = {
      name: studentNameInput.value.trim(),
      class: classSelect.value,
      term: termSelect.value,
      grandTotal: grandTotalEl.textContent
    };

    console.log("Saving student results:", studentData);
    alert("Results saved successfully!");

    // TODO: Add actual database save logic here
  } catch (error) {
    console.error("Error saving results:", error);
    alert("Error saving results. Please try again.");
  }
});

/* ======================
   CANCEL BUTTON HANDLER
====================== */
cancelBtn.addEventListener("click", () => {
  if (confirm("Are you sure you want to cancel? Any unsaved changes will be lost.")) {
    window.location.href = "/dashboard.html";
  }
});
