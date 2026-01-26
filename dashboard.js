import { supabase } from "./supabase.js";

const classesGrid = document.getElementById("classesGrid");
const totalClassesElem = document.getElementById("totalClasses");

window.addEventListener("DOMContentLoaded", async () => {
  // Check user login
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return (window.location.href = "index.html");

  const adminNameEl = document.querySelector(".admin-name");
  if (adminNameEl) adminNameEl.textContent = user.email;

  // Fetch and display total students
  //   await fetchTotalStudents();

  // Fetch and render all class cards + update total classes
  await renderClasses();
});

// Logout handler
const logoutBtn = document.querySelector(".logout");
if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    await supabase.auth.signOut();
    window.location.href = "index.html";
  });
}

// ------------------- Functions ------------------- //

async function fetchStudentCounts() {
  const { data, error } = await supabase
    .from("students")
    .select("class_id", { count: "exact" })
    .neq("class_id", null);

  if (error) {
    console.error("Error fetching student counts:", error);
    return {};
  }

  // build { classId: count }
  const counts = {};
  data.forEach((row) => {
    counts[row.class_id] = (counts[row.class_id] || 0) + 1;
  });

  return counts;
}

async function renderClasses() {
  if (!classesGrid || !totalClassesElem) {
    console.error("Classes grid or totalClasses element not found");
    return;
  }
  classesGrid.innerHTML = "";

  const [{ data: classes, error }, studentCounts] = await Promise.all([
    supabase.from("classes").select("*").order("id", { ascending: true }),
    fetchStudentCounts(),
  ]);

  if (error) {
    console.error("Error fetching classes:", error);
    return;
  }

  totalClassesElem.textContent = classes.length;

  classes.forEach((cls) => {
    const count = studentCounts[cls.id] || 0;
    const imageUrl = `https://placehold.co/400x150?text=${encodeURIComponent(cls.class_name)}`;

    const cardHTML = `
      <div class="group flex flex-col rounded-xl bg-white dark:bg-[#1a2632] border border-[#e7edf3] dark:border-[#2a3b4d] overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        <div class="h-32 bg-cover bg-center relative" style="background-image:url('${imageUrl}')">
          <div class="absolute inset-0 bg-primary/20"></div>
          <div class="absolute bottom-3 left-4 bg-white/90 px-2 py-1 rounded text-xs font-bold uppercase">
            ${cls.class_name}
          </div>
        </div>

        <div class="p-5 flex flex-col flex-1">
          <p class="text-lg font-bold">${cls.class_name}</p>

          <div class="flex items-center gap-2 text-sm text-[#4c739a] mt-1">
            <span class="material-symbols-outlined text-sm">person</span>
            <span>${count} Student${count !== 1 ? "s" : ""}</span>
          </div>

          <div class="mt-auto pt-3">
            <button
              class="manage-results-btn w-full h-9 rounded-lg font-semibold"
              data-class-id="${cls.id}"
            >
              Manage Results →
            </button>
          </div>
        </div>
      </div>
    `;

    classesGrid.insertAdjacentHTML("beforeend", cardHTML);
  });

  attachManageResultsHandlers();
}

function attachManageResultsHandlers() {
  const buttons = document.querySelectorAll(".manage-results-btn");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const classId = btn.dataset.classId;
      const className =
        btn.closest(".group")?.querySelector("p.text-lg")?.textContent || "";

      // Save info to localStorage for next page
      localStorage.setItem("selectedClassId", classId);
      localStorage.setItem("selectedClassName", className);

      // Navigate to class results page
      window.location.href = "class-results.html";
    });
  });
}

// ------------------- Modal Logic ------------------- //

const addClassCard = document.getElementById("addClassCard");
const addClassModal = document.getElementById("addClassModal");
const cancelAddClass = document.getElementById("cancelAddClass");
const saveClassBtn = document.getElementById("saveClass");
const classNameInput = document.getElementById("classNameInput");

if (addClassCard && addClassModal) {
  addClassCard.addEventListener("click", () => {
    addClassModal.classList.remove("hidden");
    addClassModal.classList.add("flex");
  });
}

if (cancelAddClass && addClassModal) {
  cancelAddClass.addEventListener("click", () => {
    addClassModal.classList.add("hidden");
    addClassModal.classList.remove("flex");
  });
}

if (saveClassBtn && classNameInput && addClassModal) {
  saveClassBtn.addEventListener("click", async () => {
    const className = classNameInput.value.trim();
    if (!className) return alert("Class name is required");

    saveClassBtn.disabled = true;
    saveClassBtn.textContent = "Saving...";

    const normalized = className.trim().replace(/\s+/g, " ");
    const classCode = normalized
      .toUpperCase()
      .replace(/^PRIMARY\s*/, "PRI")
      .replace(/\s+/g, "");

    const { error, data } = await supabase
      .from("classes")
      .insert([{ class_name: className, class_code: classCode }])
      .select();

    if (error) {
      if (error.code === "23505") alert("Class already exists!");
      else alert("Failed to add class");
      saveClassBtn.disabled = false;
      saveClassBtn.textContent = "Save";
      return;
    }

    // append the new card dynamically
    await renderClasses(); // refresh class cards + stats

    // Reset modal
    classNameInput.value = "";
    addClassModal.classList.add("hidden");
    addClassModal.classList.remove("flex");

    saveClassBtn.disabled = false;
    saveClassBtn.textContent = "Save";
  });
}
