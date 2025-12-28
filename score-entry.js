import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL = "https://xxyinaiwrdcnuzwcieum.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_ON2BhTe4y2NGLKsJ0KPFjA_5waq9ECt";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);



/* ================================
   SELECTORS
================================ */
const rows = document.querySelectorAll("tbody tr");
const saveBtn = document.querySelector("button.bg-primary");

/* ================================
   GRADE & REMARK LOGIC
================================ */
function getGradeAndRemark(total) {
  if (total >= 70) return { grade: "A", remark: "Excellent" };
  if (total >= 60) return { grade: "B", remark: "Very Good" };
  if (total >= 50) return { grade: "C", remark: "Good" };
  if (total >= 45) return { grade: "D", remark: "Fair" };
  return { grade: "F", remark: "Fail" };
}


//===============================
// SUBJECT MAP
//================================
const SUBJECT_MAP = {
  "Arabic Language": 1,
  "Quran": 2,
  "Fiqhu Sirah": 3,
  "Tahzib": 4,
  "Hadith": 5
};

/* ================================
   CALCULATE AGGREGATE
================================ */
function calculateAggregate() {
  let sum = 0;
  let count = 0;

  rows.forEach(row => {
    const totalCell = row.children[4];
    const value = Number(totalCell.textContent);

    if (!isNaN(value)) {
      sum += value;
      count++;
    }
  });

  const aggregateCell = document.querySelector("tfoot td.text-lg");
  aggregateCell.textContent = count ? Math.round(sum / count) : 0;
}

/* ================================
   PER-ROW CALCULATION
================================ */
rows.forEach(row => {
  const inputs = row.querySelectorAll("input[type='number']");
  if (inputs.length !== 3) return;

  inputs.forEach(input => {
    input.addEventListener("input", () => {
      const test1 = Number(inputs[0].value) || 0;
      const test2 = Number(inputs[1].value) || 0;
      const exams = Number(inputs[2].value) || 0;

      // Clamp values to max allowed
      inputs[0].value = Math.min(test1, 20);
      inputs[1].value = Math.min(test2, 20);
      inputs[2].value = Math.min(exams, 60);

      const total = test1 + test2 + exams;

      const totalCell = row.children[4];
      const gradeCell = row.children[5];
      const remarkCell = row.children[6];

      totalCell.textContent = total;

      const { grade, remark } = getGradeAndRemark(total);
      gradeCell.textContent = grade;
      remarkCell.textContent = remark;

      calculateAggregate();
    });
  });
});

/* ================================
   SAVE RESULTS (FRONTEND ONLY)
================================ */
saveBtn.addEventListener("click", async () => {
  const studentNameInput = document.querySelector("input[type='text']");
  const classSelect = document.querySelectorAll("select")[0];
  const termSelect = document.querySelectorAll("select")[1];

  const student_name = studentNameInput.value.trim();
  const class_id = Number(classSelect.value);
  const term = Number(termSelect.value);

  if (!student_name || !class_id || !term) {
    alert("Please fill Student Name, Class and Term");
    return;
  }

  const rowsToInsert = [];

  rows.forEach(row => {
    const subjectName = row.children[0].innerText.trim();
    const subject_id = SUBJECT_MAP[subjectName];

    if (!subject_id) return;

    const inputs = row.querySelectorAll("input[type='number']");
    const test1 = Number(inputs[0].value) || 0;
    const test2 = Number(inputs[1].value) || 0;
    const exams = Number(inputs[2].value) || 0;
    const total = test1 + test2 + exams;

    const grade = row.children[5].textContent;
    const remark = row.children[6].textContent;

    rowsToInsert.push({
      student_name,
      class_id,
      term,
      subject_id,
      test1,
      test2,
      exams,
      total,
      grade,
      remark
    });
  });

  if (!rowsToInsert.length) {
    alert("No scores entered");
    return;
  }

  saveBtn.disabled = true;
  saveBtn.textContent = "Saving...";

  const { error } = await supabase
    .from("scores")
    .insert(rowsToInsert);

  saveBtn.disabled = false;
  saveBtn.textContent = "Save Results";

  if (error) {
    console.error(error);
    alert("Failed to save results");
    return;
  }

  alert("Results saved successfully");

  // Optional reset
  location.reload();
});
