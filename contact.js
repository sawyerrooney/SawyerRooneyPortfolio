// Sends the contact form through FormSubmit without leaving the page.
// Without JavaScript, the form still posts to FormSubmit directly.
const form = document.getElementById("contact-form");
const status = document.getElementById("form-status");

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = form.querySelector("button");
    button.disabled = true;
    status.textContent = "Sending…";

    try {
        const response = await fetch(form.action.replace("formsubmit.co/", "formsubmit.co/ajax/"), {
            method: "POST",
            headers: { Accept: "application/json" },
            body: new FormData(form),
        });
        const result = await response.json();

        // FormSubmit reports success as the string "true"
        if (!response.ok || String(result.success) !== "true") {
            throw new Error(result.message);
        }

        form.reset();
        status.textContent = "Sent. Thanks for reaching out!";
    } catch {
        status.innerHTML =
            'That didn’t send. Email me at <a href="mailto:sawyer_r@mit.edu">sawyer_r@mit.edu</a>.';
    } finally {
        button.disabled = false;
    }
});
