
const form = document.getElementById("contact-form");
const status = document.getElementById("form-status");

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const button = form.querySelector('button[type="submit"]');

    button.disabled = true;
    button.textContent = "Sending...";
    status.textContent = "Sending your message...";

    try {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        const response = await fetch(
            "https://formsubmit.co/ajax/sawyer_r@mit.edu",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify(data)
            }
        );

        const result = await response.json();

        if (!response.ok || String(result.success) !== "true") {
            throw new Error(
                result.message || "FormSubmit rejected the message."
            );
        }

        form.reset();

        status.textContent = "Message sent successfully!";
        status.className = "success";

    } catch (error) {
        console.error("Contact form error:", error);

        status.textContent =
            "Unable to send your message. Please email sawyer_r@mit.edu directly.";

        status.className = "error";

    } finally {
        button.disabled = false;
        button.textContent = "Send message";
    }
});
