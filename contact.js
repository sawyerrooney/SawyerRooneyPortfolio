
const form = document.getElementById("contact-form");
const status = document.getElementById("form-status");

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const button = form.querySelector('button[type="submit"]');

    button.disabled = true;
    button.textContent = "Sending...";
    status.textContent = "Sending...";

    try {
        const data = Object.fromEntries(new FormData(form).entries());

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

        const responseText = await response.text();

        console.log("HTTP status:", response.status);
        console.log("Raw response:", responseText);

        let result;

        try {
            result = JSON.parse(responseText);
        } catch {
            throw new Error(
                `Invalid server response (HTTP ${response.status}): ${responseText}`
            );
        }

        console.log("FormSubmit response:", result);

        if (!response.ok || String(result.success) !== "true") {
            throw new Error(
                result.message || JSON.stringify(result)
            );
        }

        form.reset();
        status.textContent = "Message sent successfully!";

    } catch (error) {
        console.error("EMAIL ERROR:", error);

        status.textContent = "Error: " + error.message;

    } finally {
        button.disabled = false;
        button.textContent = "Send message";
    }
});
