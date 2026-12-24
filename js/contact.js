// Sends the contact form without leaving the page.
// If JavaScript is turned off, the form still submits normally.

const form = document.getElementById("contact-form");
const statusText = document.getElementById("form-status");
const button = form.querySelector("button");

// Show a message under the button. type is "success", "error" or "".
function showStatus(message, type) {
  statusText.textContent = message;
  statusText.className = type;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the browser from loading a new page

  if (form.elements.access_key.value === "YOUR_ACCESS_KEY_HERE") {
    showStatus("This form isn't set up yet. Please use one of the other links.", "error");
    return;
  }

  button.disabled = true;
  showStatus("Sending...", "");

  try {
    const response = await fetch(form.action, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new FormData(form),
    });
    const result = await response.json();

    if (!result.success) {
      throw new Error(result.message);
    }

    form.reset();
    showStatus("Thanks! Your message has been sent.", "success");
  } catch (error) {
    console.error(error);
    showStatus("Sorry, that didn't send. Please try again or email me directly.", "error");
  } finally {
    button.disabled = false;
  }
});
