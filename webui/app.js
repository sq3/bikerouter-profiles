import { computeProfileValues, renderTemplate, buildFilename } from "./mapping.js";

const form = document.getElementById("profile-form");
const status = document.getElementById("status");

function readChoices(formData) {
  return {
    tier: formData.get("tier"),
    mix: formData.get("mix"),
    hilliness: formData.get("hilliness"),
  };
}

function triggerDownload(filename, text) {
  const blob = new Blob([text], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  status.textContent = "";
  status.removeAttribute("data-state");

  const choices = readChoices(new FormData(form));

  try {
    const response = await fetch("template.brf");
    if (!response.ok) {
      throw new Error(`Could not load template.brf (HTTP ${response.status})`);
    }
    const template = await response.text();
    const values = computeProfileValues(choices);
    const profileText = renderTemplate(template, values);
    const filename = buildFilename(choices);

    triggerDownload(filename, profileText);
    status.textContent = `Downloaded ${filename}`;
    status.dataset.state = "success";
  } catch (error) {
    status.textContent = `Could not generate profile: ${error.message}`;
    status.dataset.state = "error";
  }
});
