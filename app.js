import sample from "./sample.js";
const $ = (id) => document.getElementById(id);
let reviewed = false;
const status = $("review-status");
const menu = document.querySelector(".menu-toggle");
const navigation = $("navigation");
function closeMenu() {
  navigation.classList.remove("open");
  menu.setAttribute("aria-expanded", "false");
}
menu.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  navigation.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
  }
});
navigation.addEventListener("click", (e) => {
  if (e.target.closest("a")) closeMenu();
});
$("contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  let first;
  const errors = {
    "contact-name": "Enter your name.",
    "contact-email": "Enter a valid email address.",
    "contact-message": "Describe what you need.",
  };
  for (const [id, message] of Object.entries(errors)) {
    const field = $(id);
    const invalid = !field.value.trim() || !field.validity.valid;
    $(id + "-error").textContent = invalid ? message : "";
    field.setAttribute("aria-invalid", String(invalid));
    if (invalid) first ||= field;
  }
  if (first) {
    $("contact-status").textContent =
      "Draft not created. Correct the highlighted fields. Nothing was sent.";
    first.focus();
    return;
  }
  const draft = [
    "STILLFORM — ENQUIRY DRAFT",
    "Not sent. Share this file yourself.",
    "",
    `Name: ${$("contact-name").value.trim()}`,
    `Email: ${$("contact-email").value.trim()}`,
    "",
    $("contact-message").value.trim(),
  ].join("\n");
  download("stillform-enquiry.txt", draft, "text/plain;charset=utf-8");
  $("contact-status").textContent =
    "Enquiry draft download prepared. Nothing was sent or saved by this page.";
});
const invalidate = () => {
  reviewed = false;
  $("export-review").disabled = true;
  $("review-state").textContent = "In progress";
  status.textContent = "Changes not reviewed. Check the fields again.";
};
$("load-sample").addEventListener("click", () => {
  $("supplier").value = sample.supplier;
  $("invoice").value = sample.invoice_number;
  $("amount").value = sample.total.toFixed(2);
  $("acknowledge").checked = false;
  invalidate();
  clearErrors();
  status.textContent =
    "Synthetic sample loaded. Known values copied locally, not extracted by AI.";
});
function clearErrors() {
  for (const id of ["invoice", "amount"]) {
    $(id).removeAttribute("aria-invalid");
    $(id + "-error").textContent = "";
  }
  $("check-error").textContent = "";
  $("acknowledge").removeAttribute("aria-invalid");
}
$("review-form").addEventListener("input", invalidate);
$("review-form").addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors();
  let first;
  if (!$("invoice").value.trim()) {
    $("invoice-error").textContent = "Enter an invoice number.";
    $("invoice").setAttribute("aria-invalid", "true");
    first = $("invoice");
  }
  if (!$("amount").value || !$("amount").validity.valid) {
    $("amount-error").textContent =
      "Enter a total from 0.01 to 999999.99, with at most two decimals.";
    $("amount").setAttribute("aria-invalid", "true");
    first ||= $("amount");
  }
  if (!$("acknowledge").checked) {
    $("check-error").textContent =
      "Check the missing payment terms before marking reviewed.";
    $("acknowledge").setAttribute("aria-invalid", "true");
    first ||= $("acknowledge");
  }
  if (first) {
    status.textContent = "Review not complete. Correct the highlighted fields.";
    first.focus();
    return;
  }
  reviewed = true;
  $("review-state").textContent = "Reviewed";
  $("export-review").disabled = false;
  status.textContent =
    "Reviewed locally. No payment was approved or sent. You can export your record.";
});
function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
$("export-review").addEventListener("click", () => {
  if (!reviewed) return;
  download(
    "stillform-review.json",
    JSON.stringify(
      {
        synthetic: true,
        mode: "manual-browser-demo",
        supplier: $("supplier").value.trim() || null,
        invoice_number: $("invoice").value.trim(),
        currency: "USD",
        total: Number($("amount").value),
        payment_terms: null,
        missing_terms_acknowledged: $("acknowledge").checked,
        status: "reviewed",
      },
      null,
      2,
    ),
    "application/json",
  );
  status.textContent =
    "Review JSON download prepared locally. Nothing was sent.";
});
$("reset").addEventListener("click", () => {
  $("review-form").reset();
  clearErrors();
  reviewed = false;
  $("export-review").disabled = true;
  $("review-state").textContent = "Not started";
  status.textContent = "Workspace reset. No data was saved.";
});
