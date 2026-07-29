import { computeProfileValues, renderTemplate, buildFilename } from "./mapping.js";

const form = document.getElementById("profile-form");
const status = document.getElementById("status");
const copyButton = document.getElementById("copy-button");

function readChoices(formData) {
  return {
    tier: formData.get("tier"),
    mix: formData.get("mix"),
    hilliness: formData.get("hilliness"),
  };
}

async function generateProfileText(choices) {
  const response = await fetch("template.brf");
  if (!response.ok) {
    throw new Error(`Could not load template.brf (HTTP ${response.status})`);
  }
  const template = await response.text();
  const values = computeProfileValues(choices);
  return renderTemplate(template, values);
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
    const profileText = await generateProfileText(choices);
    const filename = buildFilename(choices);

    triggerDownload(filename, profileText);
    status.textContent = `Downloaded ${filename}`;
    status.dataset.state = "success";
  } catch (error) {
    status.textContent = `Could not generate profile: ${error.message}`;
    status.dataset.state = "error";
  }
});

copyButton.addEventListener("click", async () => {
  status.textContent = "";
  status.removeAttribute("data-state");

  const choices = readChoices(new FormData(form));

  try {
    const profileText = await generateProfileText(choices);
    await navigator.clipboard.writeText(profileText);
    status.textContent = "Copied profile to clipboard";
    status.dataset.state = "success";
  } catch (error) {
    status.textContent = `Could not copy profile: ${error.message}`;
    status.dataset.state = "error";
  }
});
