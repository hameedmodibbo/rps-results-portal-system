import { supabase } from "./supabase.js";


const form = document.getElementById("loginForm");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = form.email.value;
  const password = form.password.value;

  const button = form.querySelector("button");
  button.disabled = true;
  button.textContent = "Signing in...";

  try {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert("Invalid login details");
      return;
    }

    // success
    window.location.href = "dashboard.html";
  } finally {
    button.disabled = false;
    button.textContent = "Sign In";
  }
});
