///! 1. Elements & State
const form = document.querySelector(".form-control");
const fields = {
    serviceName: document.getElementById("serviceName"), // input
    licenseKey: document.getElementById("licenseKey"),
    accountEmail: document.getElementById("accountEmail"),
    dashboardUrl: document.getElementById("dashboardUrl"),
    monthlyCost: document.getElementById("monthlyCost"),
    renewalDate: document.getElementById("renewalDate"),
};
const currencyInput = document.getElementById("currency");
const statusInput = document.getElementById("status");
const search_subscription = document.getElementById("search_subscription")
const status_subscription = document.getElementById("status_subscription");
const tableBody = document.getElementById("subscription-tbody");
const deleteModal = document.getElementById("delete-modal");
const cancelModal = document.getElementById("cancel-modal");
const deleteSub = document.getElementById("confirm-delete-modal");
const STORAGE_KEY = "subTrack_Storage";
const ResetFilterAllBtn = document.getElementById("Reset-Filter");
const recordCount = document.getElementById("record-count");
const form_btn = document.querySelector(".form_btn");
const statTotal = document.getElementById("stat-total");
const statActive = document.getElementById("stat-active");
const statSpend = document.getElementById("stat-spend");
let subscriptions = [];
let editingId = null;
let deleteId = null

///! Create OR Update
function handleSubmit(e) {
    e.preventDefault();
    if (!validationForm()) {
        showMessage("Please. fix the highlight fields");
        return;
    }
    const data = readForm(); // {} create
    if (editingId == null) {
        //craeting
        subscriptions.unshift({
            id: crypto.randomUUID(), // random id
            ...data,
        });
        showMessage("subscription Added");
    } else {
        const index = subscriptions.findIndex((item) => {
            return item.id == editingId

        })
        subscriptions.splice(index, 1, { id: editingId, ...data });
        editingId = null;
        showMessage("subscription Updated");
        form_btn.querySelector("span").textContent = "Add Subscription"
        form_btn.classList.replace("bg-orange-700", "bg-sky-700")
    }
    // save local storage
    saveSubscription();
    resetForm();
    // render
    render();
}
function renderStats() {
    const total = subscriptions.length;
    const active = subscriptions.filter(item => item.status === "active");
    const totals = active.reduce((acc, item) => {
        acc[item.currency] = (acc[item.currency] || 0) + item.monthlyCost;
        return acc;
    }, {});
    const spendText = Object.entries(totals)
        .map(([currency, amount]) => `${amount.toFixed(2)} ${currency}`)
        .join(" + ") || "0.00";
        statSpend.textContent = spendText;
    statTotal.textContent = total;
    statActive.textContent = active.length;

}

///! Notification
function showMessage(message) {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("p"); // element p
    toast.className = "bg-blue-50 text-blue-800 border border-blue-400 fixed bottom-5 right-5 p-3 rounded-xl";
    toast.textContent = message;
    container.append(toast);
    setTimeout(() => toast.remove(), 3000);
}

///! Save Subscription
function loadSubscription() {
    try {
        const save = localStorage.getItem(STORAGE_KEY)
        const data = JSON.parse(save)
        return Array.isArray(data) ? data : [];
    }
    catch {
        showMessage("Saved Data Could not be , Showing")
        return [];
    }
}
function saveSubscription() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(subscriptions));
    } catch {
        showMessage("Changes could not be saved");
    }
}
///! Search & Filter
function getFilteredSubscriptions() {
    const search = search_subscription.value.trim().toLowerCase();
    const status = status_subscription.value;
    return subscriptions.filter(item => {
        const matchSearch = item.serviceName.toLowerCase().includes(search) || item.licenseKey.toLowerCase().includes(search) || item.accountEmail.toLowerCase().includes(search);
        const matchStatus = status == "all" || item.status === status
        return matchSearch && matchStatus
    })
}
///! table Rendering
function createRow(item) {
    const row = document.createElement("tr")
    row.className = "text-xs ";
    row.innerHTML = `<td class="py-3.5 px-5">
                            <p class="font-bold">${item.serviceName}</p>
                            <a href="#" class="text-blue-700">
                                <span>${item.dashboardUrl} <i class="ph ph-arrow-up-right"></i></span>
                            </a>
                        </td>
                        <td class="py-3.5 px-5">${item.licenseKey}</td>
                        <td class="py-3.5 px-5">${item.accountEmail}</td>
                        <td class="py-3.5 px-5">${item.monthlyCost} ${item.currency}</td>
                        <td class="py-3.5 px-5">${item.renewalDate}</td>
                        <td class="py-3.5 px-5">${item.status}</td>
                        <td class="py-3.5 px-5 flex items-center justify-center gap-2">
                            <button data-edit class="text-gray-700 bg-gray-100 border border-gray-500 flex items-center justify-center rounded-xl text-xl w-8 h-8">
                                <i class="ph ph-pencil-simple-line"></i>
                            </button>
                            <button data-delete class="text-red-700 bg-red-100 border border-red-500 flex items-center justify-center rounded-xl text-xl w-8 h-8">
                                <i class="ph ph-trash"></i>
                            </button>
                        </td>`;
    row.querySelector("[data-delete]").addEventListener("click", () => openDeleteModal(item.id));
    row.querySelector("[data-edit]").addEventListener("click", () => startEdit(item));
    return row;
}
function renderTable() {
    const filtered = getFilteredSubscriptions();
    tableBody.replaceChildren();
    filtered.forEach(item => tableBody.append(createRow(item)));
    recordCount.textContent = `Record Item/s (${filtered.length})`;
}
///! Delete Subscription
function openDeleteModal(id) {
    const item = subscriptions.find(item => item.id == id); // item ->delete
    if (!item) return;
    deleteId = id
    document.getElementById("delete-target-name").textContent = item.serviceName;
    deleteModal.classList.remove("hidden")
}
function startEdit(item) {
    editingId = item.id;

    fields.serviceName.value = item.serviceName;
    fields.licenseKey.value = item.licenseKey;
    fields.accountEmail.value = item.accountEmail;
    fields.dashboardUrl.value = item.dashboardUrl;
    fields.monthlyCost.value = item.monthlyCost;
    fields.renewalDate.value = item.renewalDate;
    currencyInput.value = item.currency;
    statusInput.value = item.status;
    console.log(form_btn);
    form_btn.querySelector("span").textContent = "Update Subscription"
    form_btn.classList.replace("bg-sky-700", "bg-orange-700")

    form.scrollIntoView({ behavior: "smooth" });
    fields.serviceName.focus();
}

function closeDeleteModal() {
    deleteId = null;
    deleteModal.classList.add("hidden");
}
function deleteSubscription() {
    if (deleteId == null) return;
    subscriptions = subscriptions.filter(item => item.id != deleteId)
    saveSubscription();
    closeDeleteModal();
    render()
    showMessage("Subscription Deleted..")
}
ResetFilterAllBtn.addEventListener(`click`, () => {
    search_subscription.value = '';
    status_subscription.value = 'all';
    renderTable()
})
///! Render
function render() {
    renderTable()
    renderStats()
}
///! validation
// /Yousef/ --> Match Yousef
const patterns = {
    serviceName: /^[A-Za-z0-9 -]{3,30}$/,
    licenseKey: /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/, // FASF-FASFA-5235
    accountEmail: /^((?!\.)[\w\-_.]*[^.])(@\w+)(\.\w+(\.\w+)?[^.\W])$/, // yousef@debugger.com
    monthlyCost: /^\d+(?:\.\d{1,2})?$/,
    renewalDate: /^\d{4}-\d{2}-\d{2}$/,
};
function validationField(name) {
    const input = fields[name]; // input
    if (name === "licenseKey") {
        input.value = input.value.toUpperCase(); // GSDG-GSD$-4432
    }
    const valid = isValidValue(name, input.value.trim());
    document.getElementById(`error-${name}`).classList.toggle("hidden", valid);
    input.style.outline = valid ? "" : "2px solid #f43f5e";
    return valid;
}
function isValidValue(name, value) {
    if (name === "dashboardUrl") {
        return isValidUrl(value);
    }
    if (name === "renewalDate") {
        return isValidDate(value);
    }
    if (name === "monthlyCost") {
        return patterns.monthlyCost.test(value);
    }
    return patterns[name].test(value);
}

function isValidDate(value) {
    if (!patterns.renewalDate.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`); // 2026-11-01
    return date.toISOString().slice(0, 10) === value;
}

function isValidUrl(value) {
    try {
        const url = new URL(value); // URL Object
        return (url.protocol === "http:" || url.protocol === "https:") && url.hostname.includes(".") && url.username === "" && url.password === ""; // true or false
    } catch {
        return false;
    }
}

function validationForm() {
    let valid = true;
    console.log("Valid");
    for (const inputName of Object.keys(fields)) {
        if (!validationField(inputName)) {
            valid = false;
        }
    }
    return valid;
}
///!
function generateSampleKey() {
    const characters = "ABCDEFGHJKLMNPQRSTUWXZ123456789";
    const segments = [];
    for (let group = 0; group < 3; group++) {
        let segment = "";
        for (let index = 0; index < 4; index++) {
            const randomIndex = Math.floor(Math.random() * characters.length);
            segment += characters[randomIndex];
        }
        segments.push(segment);
    } // [GSDG,ASGA,4233]
    fields.licenseKey.value = segments.join("-");
    validationField("licenseKey");
}

///! Read & Reset Form
function readForm() {
    return {
        serviceName: fields.serviceName.value.trim(),
        licenseKey: fields.licenseKey.value.trim().toUpperCase(),
        accountEmail: fields.accountEmail.value.trim(),
        dashboardUrl: fields.dashboardUrl.value.trim(),
        monthlyCost: Number(fields.monthlyCost.value),
        renewalDate: fields.renewalDate.value,
        currency: currencyInput.value,
        status: statusInput.value,
    };
}
function resetForm() {
    form.reset();
    // currencyInput.value ="USD"
}

///! Events
form.addEventListener("submit", handleSubmit);
search_subscription.addEventListener("input", renderTable)
status_subscription.addEventListener("change", renderTable)
cancelModal.addEventListener("click", closeDeleteModal);
deleteSub.addEventListener("click", deleteSubscription);
document.querySelector(".geberate-key-btn").addEventListener("click", generateSampleKey);

for (const name of Object.keys(fields)) {
    fields[name].addEventListener("input", () => validationField(name));
}

subscriptions = loadSubscription()
render()





