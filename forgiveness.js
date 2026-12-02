const responseMessage = document.querySelector(".response-message");
const answerButtons = document.querySelectorAll("[data-answer]");
const conditionModal = document.getElementById("conditionModal");
const conditionInput = document.getElementById("conditionInput");
const conditionCancel = document.getElementById("conditionCancel");
const conditionProceed = document.getElementById("conditionProceed");

function spawnFloatingHearts(count, symbols) {
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const heart = document.createElement("span");
      heart.className = "floating-heart";
      heart.setAttribute("aria-hidden", "true");
      heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      heart.style.left = `${8 + Math.random() * 84}vw`;
      heart.style.fontSize = `${14 + Math.random() * 16}px`;
      heart.style.setProperty("--duration", `${2.4 + Math.random() * 1.8}s`);
      heart.style.setProperty("--drift", `${(Math.random() - 0.5) * 90}px`);
      heart.style.setProperty("--rot", `${(Math.random() - 0.5) * 40}deg`);
      document.body.appendChild(heart);

      heart.addEventListener("animationend", () => heart.remove(), { once: true });
    }, i * 90);
  }
}

let noClicks = 0;
const yesButton = document.querySelector('[data-answer="yes"]');
const noButton = document.querySelector('[data-answer="no"]');

answerButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const answer = button.dataset.answer;

    answerButtons.forEach((btn) => btn.classList.remove("is-selected"));
    button.classList.add("is-selected");

    if (answer === "no") {
      noClicks += 1;
      fetch("/api/forgiveness", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer: `no (click ${noClicks})` })
      }).catch(() => {});

      const noScale = Math.max(0, 1 - noClicks * 0.25);
      const yesScale = 1 + noClicks * 0.16;
      if (yesButton) {
        yesButton.style.transform = `scale(${yesScale})`;
      }
      if (noButton) {
        if (noScale <= 0) {
          noButton.style.display = "none";
        } else {
          noButton.style.transform = `scale(${noScale})`;
          noButton.style.opacity = String(noScale);
        }
      }

      responseMessage.classList.remove("is-visible");
      void responseMessage.offsetWidth;
      responseMessage.textContent = "Please! 🥺";
      responseMessage.classList.add("is-visible");
      return;
    }

    if (answer === "yes") {
      fetch("/api/forgiveness", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer: "yes" })
      }).catch(() => {});
      sessionStorage.removeItem("ellaCondition");
      responseMessage.classList.remove("is-visible");
      void responseMessage.offsetWidth;
      responseMessage.textContent = "You just made my whole world brighter. ♥";
      responseMessage.classList.add("is-visible");
      spawnFloatingHearts(22, ["♥", "♡", "✨"]);
      setTimeout(() => {
        window.location.href = "thank-you.html";
      }, 1500);
      return;
    }

    if (answer === "condition") {
      conditionModal.hidden = false;
      conditionInput.focus();
    }
  });
});

conditionCancel.addEventListener("click", () => {
  conditionModal.hidden = true;
});

conditionProceed.addEventListener("click", () => {
  const conditionText = conditionInput.value.trim();
  fetch("/api/forgiveness", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ answer: "condition", conditionText })
  }).catch(() => {});
  if (conditionText) {
    sessionStorage.setItem("ellaCondition", conditionText);
  } else {
    sessionStorage.removeItem("ellaCondition");
  }
  conditionModal.hidden = true;
  spawnFloatingHearts(14, ["♥", "♡", "✨"]);
  setTimeout(() => {
    window.location.href = "thank-you.html";
  }, 600);
});
