import { supabase } from "./supabase.js";

window.addEventListener("DOMContentLoaded", async () => {
  // Check user login
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return window.location.href = "login.html";

  const adminNameEl = document.querySelector(".admin-name");
  if (adminNameEl) adminNameEl.textContent = user.email;

  // Fetch and display total students
  await fetchTotalStudents();

  // Fetch and render all class cards + update total classes
  await fetchAndRenderClasses();
});

// Logout handler
const logoutBtn = document.querySelector(".logout");
if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    await supabase.auth.signOut();
    window.location.href = "login.html";
  });
}

// ------------------- Functions ------------------- //

async function fetchTotalStudents() {
  const { data, error } = await supabase
    .from("students")
    .select("*", { count: "exact" });

  if (error) return console.error("Error fetching total students:", error);

  const totalStudentsEl = document.getElementById("totalStudents");
  if (totalStudentsEl) totalStudentsEl.textContent = data?.length || 0;
}

async function fetchAndRenderClasses() {
  const { data: classes, error } = await supabase
    .from("classes")
    .select("*")
    .order("id", { ascending: true });

  if (error) return console.error("Error fetching classes:", error);

  const classesGrid = document.querySelector(".grid.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-3");
  if (!classesGrid) return;

  classesGrid.innerHTML = ""; // clear existing cards

  classes.forEach(cls => {
    const safeClassName = cls.class_name.replace(/[^a-zA-Z0-9 ]/g, "");
    const imageUrl = `https://via.placeholder.com/400x150?text=${encodeURIComponent(safeClassName)}`;

    const cardHTML = `
      <div class="group flex flex-col rounded-xl bg-white dark:bg-[#1a2632] border border-[#e7edf3] dark:border-[#2a3b4d] overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200">
        <div class="h-32 w-full bg-cover bg-center relative" style='background-image: url("${imageUrl}");'>
          <div class="absolute inset-0 bg-primary/20 group-hover:bg-primary/10 transition-colors"></div>
          <div class="absolute bottom-3 left-4 bg-white/90 dark:bg-black/70 backdrop-blur-sm px-2 py-1 rounded text-xs font-bold uppercase tracking-wider text-[#0d141b] dark:text-white">${cls.class_name}</div>
        </div>
        <div class="p-5 flex flex-col gap-4 flex-1">
          <div class="flex flex-col gap-1">
            <div class="flex justify-between items-center">
              <p class="text-[#0d141b] dark:text-white text-lg font-bold leading-tight">${cls.class_name}</p>
              <span class="inline-flex items-center rounded-full bg-yellow-100 dark:bg-yellow-900/30 px-2.5 py-0.5 text-xs font-medium text-yellow-800 dark:text-yellow-300">
                Results Pending
              </span>
            </div>
            <div class="flex items-center gap-2 text-[#4c739a] dark:text-[#8b9bb4] text-sm">
              <span class="material-symbols-outlined text-sm">person</span>
              <span>0 Students</span>
            </div>
          </div>
          <div class="mt-auto pt-2">
            <button class="w-full flex items-center justify-center rounded-lg h-9 px-4 bg-[#e7edf3] hover:bg-[#dbe4ed] dark:bg-[#2a3b4d] dark:hover:bg-[#384d63] text-[#0d141b] dark:text-white text-sm font-semibold leading-normal transition-colors group-hover:bg-primary group-hover:text-white dark:group-hover:bg-primary">
              <span>Manage Results</span>
              <span class="material-symbols-outlined ml-2 !text-sm">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>
    `;

    classesGrid.insertAdjacentHTML("beforeend", cardHTML);
  });

  // Update total classes count
  const totalClassesElem = document.getElementById("totalClasses");
  if (totalClassesElem) totalClassesElem.textContent = classes.length;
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

    const classCode = className
      .toUpperCase()
      .replace(/\s+/g, "")
      .replace("PRIMARY", "PRI");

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
    await fetchAndRenderClasses(); // refresh class cards + stats

    // Reset modal
    classNameInput.value = "";
    addClassModal.classList.add("hidden");
    addClassModal.classList.remove("flex");

    saveClassBtn.disabled = false;
    saveClassBtn.textContent = "Save";
  });
}
