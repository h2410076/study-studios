const popupOverlay = document.getElementById("popup-overlay");
const popupForm = document.getElementById("popup-form");
const popupTitle = document.getElementById("popup-title");
const popupMessage = document.getElementById("popup-message");
const popupFields = document.getElementById("popup-fields");
const popupError = document.getElementById("popup-error");
const popupConfirm = document.getElementById("popup-confirm");
let popupResolver = null;

function openPopup(settings) {
    return new Promise(resolve => {
        popupResolver = resolve;
        popupTitle.textContent = settings.title || "Notice";
        popupMessage.textContent = settings.message || "";
        popupConfirm.textContent = settings.confirmText || "Confirm";
        popupConfirm.classList.toggle("danger",settings.danger === true);
        popupError.textContent = "";
        popupFields.innerHTML = "";
        const fields = settings.fields || [];

        fields.forEach(field => {
            const wrapper = document.createElement("div");
            wrapper.className = "popup-field";
            const label = document.createElement("label");
            label.textContent = field.label;
            label.htmlFor = `popup-${field.name}`;

            let input;
            if (field.type === "textarea") {
                input = document.createElement("textarea");
            } else if (field.type === "select") {
                input = document.createElement("select");
                (field.options || []).forEach(option => {
                    const optionElement = document.createElement("option");
                    optionElement.value = option.value;
                    optionElement.textContent = option.label;
                    input.appendChild(optionElement);
                });

            } else {
                input = document.createElement("input");
                input.type = field.type || "text";
            }

            input.id = `popup-${field.name}`;
            input.name = field.name;

            if (field.placeholder) {input.placeholder = field.placeholder;}
            if (field.value !== undefined) {input.value = field.value;}
            if (field.required) {input.required = true;}

            wrapper.appendChild(label);
            wrapper.appendChild(input);
            popupFields.appendChild(wrapper);
        });

        popupOverlay.hidden = false;
        document.body.style.overflow = "hidden";
        const firstInput = popupFields.querySelector("input, textarea, select");
        if (firstInput) {firstInput.focus();}
        document.addEventListener("keydown", handlePopupKeydown);
    });
}

function closePopup(result = null) {
    if (!popupResolver) return;
    popupOverlay.hidden = true;
    document.body.style.overflow = "";
    document.removeEventListener("keydown", handlePopupKeydown);
    const resolve = popupResolver;
    popupResolver = null;
    resolve(result);
}

function handlePopupKeydown(event) {
    if (event.key === "Escape") {closePopup();}
}

popupForm.addEventListener("submit", event => {
    event.preventDefault();
    const fields = popupFields.querySelectorAll("input, textarea, select");
    const result = {};
    for (const field of fields) {
        if (field.required && !field.value.trim()) {
            popupError.textContent = "Please fill in all required fields.";
            field.focus();
            return;
        }
        result[field.name] = field.value.trim();
    }

    popupError.textContent = "";
    closePopup(result);
});

document.getElementById("popup-cancel").addEventListener("click", () => {closePopup(null);});

popupOverlay.addEventListener("click", event => {
    if (event.target === popupOverlay) {
        closePopup(null);
    }
});