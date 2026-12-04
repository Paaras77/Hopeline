import {
  auth,
  authErrorMessage,
  logInWithEmail,
  logOut,
  signUpWithEmail,
} from "./login.js";

const panels = ["signup", "verify", "complete", "login"];
function showPanel(id) {
  panels.forEach((panel) =>
    document.getElementById(panel).classList.toggle("hidden", panel !== id),
  );
  document.getElementById("tagline").textContent =
    id === "login"
      ? "Move money home without the extra cost."
      : id === "complete"
        ? "You’re ready to send."
        : id === "verify"
          ? "A quick check keeps your money safe."
          : "Send, hold and exchange money across borders.";
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document
  .querySelectorAll("[data-show]")
  .forEach((button) =>
    button.addEventListener("click", () => showPanel(button.dataset.show)),
  );
document
  .getElementById("signup-form")
  .addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    const submitButton = event.currentTarget.querySelector(
      'button[type="submit"]',
    );
    const error = document.getElementById("signup-error");
    submitButton.disabled = true;
    error.textContent = "";
    try {
      // Only these two values are sent to Firebase Authentication.
      await signUpWithEmail(
        document.getElementById("email").value.trim(),
        document.getElementById("password").value,
      );
    } catch (authError) {
      error.textContent = authErrorMessage(authError);
      submitButton.disabled = false;
      return;
    }
    submitButton.disabled = false;
    const name = document.getElementById("full-name").value.trim();
    document.getElementById("welcome").textContent =
      `Welcome aboard, ${name.split(" ")[0]}. Your account setup is ready to finish.`;
    showPanel("verify");
  });
document
  .getElementById("back")
  .addEventListener("click", () => showPanel("signup"));
document.querySelectorAll(".doc-choice").forEach((button) =>
  button.addEventListener("click", () => {
    document
      .querySelectorAll(".doc-choice")
      .forEach((item) =>
        item.setAttribute("aria-pressed", item === button ? "true" : "false"),
      );
  }),
);
document.getElementById("document").addEventListener("change", (event) => {
  document.getElementById("file-name").textContent =
    event.target.files[0]?.name || "";
  document.getElementById("verify-error").textContent = "";
});
document.getElementById("finish").addEventListener("click", () => {
  const file = document.getElementById("document").files[0];
  if (!file) {
    document.getElementById("verify-error").textContent =
      "Choose a document file to continue.";
    return;
  }
  document.getElementById("verify-error").textContent = "";
  showPanel("complete");
});
document
  .getElementById("login-form")
  .addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    const submitButton = event.currentTarget.querySelector(
      'button[type="submit"]',
    );
    const error = document.getElementById("login-error");
    submitButton.disabled = true;
    error.textContent = "";
    try {
      await logInWithEmail(
        document.getElementById("login-email").value.trim(),
        document.getElementById("login-password").value,
      );
      openApp("dashboard");
    } catch (authError) {
      error.textContent = authErrorMessage(authError);
    } finally {
      submitButton.disabled = false;
    }
  });
document.getElementById("passkey").addEventListener("click", () => {
  document.getElementById("login-error").textContent =
    "Passkey sign-in is not connected yet.";
});
document
  .getElementById("home")
  .addEventListener("click", () => openApp("dashboard"));
document.getElementById("add-money").addEventListener("click", () => {
  document.getElementById("complete-title").textContent = "Ready to add money";
  document.querySelector("#complete .intro").textContent =
    "Choose an account to get started.";
});
const appView = document.getElementById("app-view");
const routeNames = [
  "dashboard",
  "send-amount",
  "send-recipient",
  "send-delivery",
  "send-review",
  "transfer-success",
  "transfer-failure",
  "request",
  "accounts",
  "savings",
  "activity",
  "cards",
  "credit",
  "esim",
  "profile",
  "transaction",
  "receipt",
  "activity-error",
];
const flowSteps = ["Amount", "Recipient", "Delivery", "Review"];
const transfer = {
  currency: "USD",
  payout: "Bank account",
  delivery: "Instant",
  arrival: "In minutes",
};
function openApp(page) {
  document.querySelector(".shell").classList.add("app-hidden");
  appView.classList.remove("app-hidden");
  goTo(page);
}
function goTo(page) {
  routeNames.forEach((name) =>
    document
      .getElementById(`page-${name}`)
      .classList.toggle("app-hidden", name !== page),
  );
  document
    .querySelectorAll(".app-nav button")
    .forEach((button) =>
      button.classList.toggle(
        "active",
        page === button.dataset.page ||
          (page.startsWith("send-") && button.dataset.page === "send-amount") ||
          (page === "request" && button.dataset.page === "dashboard"),
      ),
    );
  if (page.startsWith("send-")) renderTransfer();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document
  .querySelectorAll("[data-go]")
  .forEach((button) =>
    button.addEventListener("click", () => goTo(button.dataset.go)),
  );
document
  .querySelectorAll(".app-nav [data-page]")
  .forEach((button) =>
    button.addEventListener("click", () => goTo(button.dataset.page)),
  );
const balanceInGbp = 2480;
const exchangeRateFromGbp = { GBP: 1, USD: 1.25, CAD: 1.72, EUR: 1.17 };
const currencySymbols = {
  GBP: "\u00a3",
  USD: "$",
  CAD: "C$",
  EUR: "\u20ac",
};
document.querySelectorAll("[data-balance-currency]").forEach((button) => {
  button.addEventListener("click", () => {
    const currency = button.dataset.balanceCurrency;
    document.querySelectorAll("[data-balance-currency]").forEach((option) => {
      const selected = option === button;
      option.setAttribute("aria-pressed", String(selected));
      option.classList.toggle("selected", selected);
    });
    document.getElementById("balance-label").textContent =
      `${currency} balance`;
    document.querySelector(".balance-amount").textContent =
      `${currencySymbols[currency]}${(balanceInGbp * exchangeRateFromGbp[currency]).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  });
});
document.querySelector('[data-balance-currency="GBP"]').click();
const homeCardTargets = ["accounts", "credit", "savings", "esim", "cards"];
document.querySelectorAll("#page-dashboard > .stat-row .stat").forEach((card, index) => {
  const target = homeCardTargets[index];
  card.setAttribute("role", "link");
  card.setAttribute("tabindex", "0");
  card.setAttribute("aria-label", `Open ${target}`);
  card.addEventListener("click", () => goTo(target));
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      goTo(target);
    }
  });
  card.addEventListener("mouseenter", () => {
    document.querySelectorAll(".app-nav button").forEach((button) => {
      button.classList.toggle("preview-active", button.dataset.page === target);
    });
  });
  card.addEventListener("mouseleave", () => {
    document.querySelectorAll(".app-nav button").forEach((button) => {
      button.classList.remove("preview-active");
    });
  });
});
function amount() {
  return Math.max(0, Number(document.getElementById("send-amount").value) || 0);
}
function money(value, code = "GBP") {
  return `${code === "GBP" ? "£" : code === "EUR" ? "€" : code === "USD" ? "$" : ""}${value.toFixed(2)}${code === "NGN" ? " NGN" : ""}`;
}
function renderTransfer() {
  const sent = amount(),
    received = sent * 1.25,
    name =
      document.getElementById("recipient-name").value.trim() || "Recipient";
  document.getElementById("receive-amount").value = received.toFixed(2);
  document
    .querySelectorAll(".recipient-inline")
    .forEach((node) => (node.textContent = name));
  document
    .querySelectorAll(".sent-amount")
    .forEach((node) => (node.textContent = money(sent)));
  document
    .querySelectorAll(".receive-inline")
    .forEach(
      (node) =>
        (node.textContent = `${received.toFixed(2)} ${transfer.currency}`),
    );
  document.getElementById("review-account").textContent =
    document.getElementById("account-number").value;
  document.getElementById("review-delivery").textContent = transfer.delivery;
  document
    .querySelectorAll(".arrival-inline")
    .forEach((node) => (node.textContent = transfer.arrival.toLowerCase()));
  document.querySelectorAll("[data-summary]").forEach((summary) => {
    summary.innerHTML = `<h2>Transfer summary</h2><div class="summary-line"><span>You send</span><strong>${money(sent)}</strong></div><div class="summary-line"><span>Example rate</span><strong>1 GBP = 1.25 ${transfer.currency}</strong></div><div class="summary-line"><span>Transfer fee</span><strong>£0.00</strong></div><div class="summary-line"><span>They receive</span><strong>${received.toFixed(2)} ${transfer.currency}</strong></div><div class="summary-line" style="border:0"><span>Arrives</span><strong>${transfer.arrival}</strong></div>${document.getElementById("page-send-recipient").classList.contains("app-hidden") ? "" : '<div class="summary-note">Zero transfer fees on this transfer.</div>'}`;
  });
  document.querySelectorAll("[data-step-indicator]").forEach((container) => {
    const stage = [
      "send-amount",
      "send-recipient",
      "send-delivery",
      "send-review",
    ].indexOf(
      document
        .querySelector(".app-page:not(.app-hidden)")
        ?.id?.replace("page-", ""),
    );
    container.innerHTML = flowSteps
      .map(
        (label, index) =>
          `<div class="step-item ${index < stage ? "done" : index === stage ? "current" : ""}"><span class="step-circle">${index + 1}</span>${label}</div>`,
      )
      .join("");
  });
}
document
  .getElementById("send-amount")
  .addEventListener("input", renderTransfer);
document
  .getElementById("recipient-name")
  .addEventListener("input", renderTransfer);
document
  .getElementById("account-number")
  .addEventListener("input", renderTransfer);
document.getElementById("dash-amount").addEventListener("input", (event) => {
  document.getElementById("dash-receive").value = (
    (Number(event.target.value) || 0) * 1.25
  ).toFixed(2);
  document.getElementById("send-amount").value = event.target.value;
  renderTransfer();
});
document
  .querySelectorAll(".currency-options [data-currency]")
  .forEach((button) =>
    button.addEventListener("click", () => {
      document
        .querySelectorAll(".currency-options .choice")
        .forEach((option) =>
          option.classList.toggle("selected", option === button),
        );
      transfer.currency = button.dataset.currency;
      renderTransfer();
    }),
  );
document.querySelectorAll(".payout-options [data-payout]").forEach((button) =>
  button.addEventListener("click", () => {
    document
      .querySelectorAll(".payout-options .choice")
      .forEach((option) =>
        option.classList.toggle("selected", option === button),
      );
    transfer.payout = button.dataset.payout;
  }),
);
document
  .querySelectorAll(".delivery-options [data-delivery]")
  .forEach((button) =>
    button.addEventListener("click", () => {
      document
        .querySelectorAll(".delivery-options .choice")
        .forEach((option) =>
          option.classList.toggle("selected", option === button),
        );
      transfer.delivery = button.dataset.delivery;
      transfer.arrival = button.dataset.arrival;
      renderTransfer();
    }),
  );
document.getElementById("confirm-transfer").addEventListener("click", () => {
  const account = document.getElementById("account-number").value.trim();
  goTo(account === "0000000000" ? "transfer-failure" : "transfer-success");
});
document.getElementById("view-receipt").addEventListener("click", () => {
  syncTransactionFromTransfer();
  goTo("receipt");
});
document.getElementById("send-request").addEventListener("click", () => {
  alert("Money request sent (prototype).");
  goTo("dashboard");
});
document.getElementById("browse-esim").addEventListener("click", () => {
  openActionSheet("browse-esim");
});
document.getElementById("install-esim").addEventListener("click", () => {
  alert(
    "eSIM installation is a visual prototype and is not connected to a provider.",
  );
});
document
  .getElementById("account-request-details")
  .addEventListener("click", () => {
    alert(
      "These account details are example values and cannot receive payments.",
    );
  });
document.getElementById("copy-account").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(
      "Sort code: 00-00-00 | Account number: 00000000",
    );
    alert("Example account details copied.");
  } catch {
    alert(
      "Example account details: sort code 00-00-00, account number 00000000.",
    );
  }
});
document
  .getElementById("add-savings")
  .addEventListener("click", () => openActionSheet("add-savings"));
document
  .getElementById("withdraw-savings")
  .addEventListener("click", () =>
    alert("Savings withdrawals are not connected in this prototype."),
  );
document
  .getElementById("use-credit")
  .addEventListener("click", () =>
    alert("Credit is an example screen and is not connected to a lender."),
  );
document
  .getElementById("repay-credit")
  .addEventListener("click", () => openActionSheet("repay-credit"));
document.getElementById("freeze-card").addEventListener("click", (event) => {
  const frozen = event.currentTarget.dataset.frozen === "true";
  if (frozen) {
    event.currentTarget.dataset.frozen = "false";
    event.currentTarget.textContent = "Freeze card";
    return;
  }
  openActionSheet("freeze-card");
});
document
  .getElementById("show-card")
  .addEventListener("click", () =>
    alert(
      "Card number and security details are example-only and are not available.",
    ),
  );
document
  .getElementById("add-wallet")
  .addEventListener("click", () =>
    alert("Wallet provisioning is not connected."),
  );
document
  .getElementById("tap-enable")
  .addEventListener("click", () => alert("Tap to pay is not connected."));
document
  .getElementById("edit-profile")
  .addEventListener("click", () =>
    alert(
      "Profile editing is not connected. The page stores only your Firebase email/password credentials.",
    ),
  );
document.getElementById("sign-out").addEventListener("click", async () => {
  await logOut();
  appView.classList.add("app-hidden");
  document.querySelector(".shell").classList.remove("app-hidden");
  showPanel("login");
});
document
  .querySelectorAll(".activity-filters [data-filter]")
  .forEach((button) => {
    button.addEventListener("click", () => {
      document
        .querySelectorAll(".activity-filters .filter")
        .forEach((filter) =>
          filter.classList.toggle("active", filter === button),
        );
      filterActivity();
    });
  });
document
  .querySelector(".activity-search")
  .addEventListener("input", filterActivity);
function filterActivity() {
  const selected =
    document.querySelector(".activity-filters .filter.active")?.dataset
      .filter || "All";
  const query = document
    .querySelector(".activity-search")
    .value.trim()
    .toLowerCase();
  const emptyAction = document.querySelector("#activity-empty [data-go]");
  const requesting = selected === "Received";
  emptyAction.dataset.go = requesting ? "request" : "send-amount";
  emptyAction.textContent = requesting ? "Request money" : "Send money";
  let visibleRows = 0;
  document.querySelectorAll("#page-activity .activity-row").forEach((row) => {
    const status = row.dataset.status;
    const statusMatch =
      selected === "All" ||
      (selected === "Sent" && status !== "Received") ||
      status === selected;
    const visible =
      statusMatch && row.textContent.toLowerCase().includes(query);
    row.classList.toggle("app-hidden", !visible);
    if (visible) visibleRows++;
  });
  document
    .querySelectorAll("#page-activity .activity-head")
    .forEach((head) => head.classList.toggle("app-hidden", visibleRows === 0));
  document
    .getElementById("activity-empty")
    ?.classList.toggle("app-hidden", visibleRows !== 0);
  document
    .querySelector("#page-activity .activity-stats")
    ?.classList.toggle("app-hidden", visibleRows === 0);
}
document
  .querySelector("#page-activity .activity-controls")
  .insertAdjacentHTML(
    "afterend",
    '<div class="empty-state app-hidden" id="activity-empty"><div class="empty-count">0</div><h2>No transfers yet</h2><p>When you send or receive money, every transfer will show up here.</p><button class="button" data-go="send-amount">Send money</button></div>',
  );
document
  .querySelector("#activity-empty [data-go]")
  .addEventListener("click", (event) => goTo(event.currentTarget.dataset.go));
document.querySelectorAll("#page-activity .activity-row").forEach((row) => {
  row.dataset.initials = row.children[1]
    .textContent.trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
  row.tabIndex = 0;
  row.setAttribute("role", "link");
  row.setAttribute(
    "aria-label",
    `${row.dataset.status === "Received" ? "View transfer from" : "View transfer to"} ${row.children[1].textContent}`,
  );
  const openTransaction = () => {
    const values = [...row.children].map((cell) => cell.textContent.trim());
    const incoming = row.dataset.status === "Received";
    document
      .querySelectorAll(".transaction-recipient")
      .forEach((node) => (node.textContent = values[1]));
    document.querySelector(".transaction-direction").textContent = incoming ? "\u2014" : "Transfer to";
    document.querySelector(".transaction-received-label").textContent =
      incoming ? "\u2014" : "They got";
    document.querySelector(".receipt-recipient-label").textContent = incoming ? "\u2014" : "To";
    document
      .querySelectorAll(".transaction-sent")
      .forEach((node) => (node.textContent = incoming ? values[4] : values[3]));
    document
      .querySelectorAll(".transaction-received")
      .forEach((node) => (node.textContent = incoming ? "\u2014" : `${values[4]} USD`));
    document.querySelector(
      "#page-transaction .transaction-details .data-row strong",
    ).textContent = `${values[2]} · Example Bank`;
    document
      .querySelectorAll(".transaction-amount .status")
      .forEach((node) => (node.textContent = row.dataset.status));
    goTo("transaction");
  };
  row.addEventListener("click", openTransaction);
  row.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openTransaction();
    }
  });
});
function syncTransactionFromTransfer() {
  const recipient =
    document.getElementById("recipient-name").value.trim() || "Recipient";
  const sent = money(amount());
  const received = `${(amount() * 1.25).toFixed(2)} ${transfer.currency}`;
  document
    .querySelectorAll(".transaction-recipient")
    .forEach((node) => (node.textContent = recipient));
  document
    .querySelectorAll(".transaction-sent")
    .forEach((node) => (node.textContent = sent));
  document
    .querySelectorAll(".transaction-received")
    .forEach((node) => (node.textContent = received));
  document.querySelector(".transaction-direction").textContent = "Transfer to";
  document.querySelector(".transaction-received-label").textContent = "They got";
  document.querySelector(".receipt-recipient-label").textContent = "To";
}
document
  .getElementById("report-transfer")
  .addEventListener("click", () =>
    alert("Support reporting is not connected in this prototype."),
  );
document
  .getElementById("download-receipt")
  .addEventListener("click", () => window.print());
document.getElementById("share-receipt").addEventListener("click", async () => {
  const shareData = {
    title: "Transfer receipt",
    text: `Receipt for ${document.querySelector("#page-receipt .transaction-sent").textContent} to ${document.querySelector("#page-receipt .transaction-recipient").textContent}. Example receipt.`,
  };
  if (navigator.share) await navigator.share(shareData);
  else alert(shareData.text);
});
document
  .getElementById("retry-activity")
  .addEventListener("click", () => goTo("activity"));
const actionDialog = document.getElementById("action-dialog");
const actionContent = document.getElementById("action-content");
const actionSheets = {
  "add-money": `<span class="action-eyebrow">Accounts · Add money</span><h2 id="action-title">Add money</h2><form class="action-form"><div class="action-field"><label for="action-amount">Amount</label><input id="action-amount" type="number" min="1" step="0.01" value="200.00" required></div><div class="action-options"><button type="button" class="action-option selected" data-action-choice>Bank transfer</button><button type="button" class="action-option" data-action-choice>Debit card</button></div><div class="action-success" hidden></div><div class="action-buttons"><button type="button" class="outline" data-action-close>Cancel</button><button class="button" type="submit">Add £200.00</button></div></form>`,
  exchange: `<span class="action-eyebrow">Accounts · Exchange</span><h2 id="action-title">Exchange</h2><form class="action-form"><div class="row"><div class="action-field"><label for="exchange-from">From GBP</label><input id="exchange-from" type="number" min="1" step="0.01" value="100.00" required></div><div class="action-field"><label for="exchange-to">To USD</label><input id="exchange-to" type="number" value="125.00" readonly></div></div><p class="action-note">Example rate. 1 GBP = 1.25 USD</p><div class="action-success" hidden></div><div class="action-buttons"><button type="button" class="outline" data-action-close>Cancel</button><button class="button" type="submit">Exchange</button></div></form>`,
  "repay-credit": `<span class="action-eyebrow">Credit · Repay</span><h2 id="action-title">Repay credit</h2><form class="action-form"><div class="action-field"><label for="repay-amount">Amount</label><input id="repay-amount" type="number" min="1" step="0.01" value="25.00" required></div><p class="action-note">Next repayment due 1 Dec · paid from GBP balance</p><div class="action-success" hidden></div><div class="action-buttons"><button type="button" class="outline" data-action-close>Cancel</button><button class="button" type="submit">Repay £25.00</button></div></form>`,
  "add-savings": `<span class="action-eyebrow">Savings · Add to savings</span><h2 id="action-title">Add to savings</h2><form class="action-form"><div class="action-options"><button type="button" class="action-option selected" data-action-choice>Emergency fund</button><button type="button" class="action-option" data-action-choice>Family trip</button></div><div class="action-field"><label for="savings-amount">Amount</label><input id="savings-amount" type="number" min="1" step="0.01" value="50.00" required></div><div class="action-success" hidden></div><div class="action-buttons"><button type="button" class="outline" data-action-close>Cancel</button><button class="button" type="submit">Add £50.00</button></div></form>`,
  "browse-esim": `<span class="action-eyebrow">eSIM · Browse plans</span><h2 id="action-title">Choose a plan</h2><form class="action-form"><div class="action-options"><button type="button" class="action-option selected" data-action-choice>Europe 5 GB · £9</button><button type="button" class="action-option" data-action-choice>Africa 3 GB · £8</button><button type="button" class="action-option" data-action-choice>Global 10 GB · £20</button></div><p class="action-note">You will install it by QR code in the next step.</p><div class="action-success" hidden></div><div class="action-buttons"><button type="button" class="outline" data-action-close>Cancel</button><button class="button" type="submit">Continue</button></div></form>`,
  "freeze-card": `<span class="action-eyebrow">Cards · Freeze card</span><h2 id="action-title">Freeze card?</h2><p class="action-note">Payments will be declined until you unfreeze it. You can unfreeze at any time.</p><div class="action-success" hidden></div><div class="action-buttons"><button type="button" class="outline" data-action-close>Cancel</button><button type="button" class="button danger" id="confirm-freeze">Freeze card</button></div>`,
};
actionSheets["invite-friend"] = `<span class="action-eyebrow">Hopline · Invite a friend</span><h2 id="action-title">Share your invite</h2><p class="action-note">Share this demo link and code with a friend. Referral rewards are not connected in this prototype.</p><div class="invite-detail"><div><label for="invite-link-value">Invite link</label><code id="invite-link-value"></code></div><button type="button" class="outline" data-copy-invite="link">Copy link</button></div><div class="invite-detail"><div><label for="invite-code-value">Invite code</label><code id="invite-code-value">HOPLINE50</code></div><button type="button" class="outline" data-copy-invite="code">Copy code</button></div><div class="action-buttons"><button type="button" class="outline" data-action-close>Done</button><button type="button" class="button" id="share-invite">Share invite</button></div>`;
const inviteCode = "HOPLINE50";
const inviteUrl = new URL(window.location.pathname, window.location.origin);
inviteUrl.searchParams.set("invite", inviteCode);
const inviteLink = inviteUrl.href;
async function copyInviteValue(value, button) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
    } else {
      const temporaryInput = document.createElement("textarea");
      temporaryInput.value = value;
      temporaryInput.style.position = "fixed";
      temporaryInput.style.opacity = "0";
      document.body.append(temporaryInput);
      temporaryInput.select();
      const copied = document.execCommand("copy");
      temporaryInput.remove();
      if (!copied) throw new Error("Clipboard copy was unavailable");
    }
    button.textContent = "Copied";
  } catch {
    button.textContent = "Copy unavailable";
  }
}
function openActionSheet(kind) {
  actionDialog.dataset.kind = kind;
  actionContent.innerHTML = actionSheets[kind];
  if (kind === "invite-friend") {
    actionContent.querySelector("#invite-link-value").textContent = inviteLink;
    actionContent.querySelectorAll("[data-copy-invite]").forEach((button) => {
      button.addEventListener("click", () => {
        const value = button.dataset.copyInvite === "code" ? inviteCode : inviteLink;
        copyInviteValue(value, button);
      });
    });
    actionContent.querySelector("#share-invite").addEventListener("click", async (event) => {
      const button = event.currentTarget;
      if (navigator.share) {
        try {
          await navigator.share({
            title: "Join Hopline",
            text: `Use my invite code ${inviteCode} to join Hopline.`,
            url: inviteLink,
          });
        } catch (error) {
          if (error.name !== "AbortError") await copyInviteValue(inviteLink, button);
        }
      } else {
        await copyInviteValue(inviteLink, button);
      }
    });
  }
  actionDialog.showModal();
  actionContent
    .querySelector("form")
    ?.addEventListener("submit", handleActionSubmit);
  actionContent
    .querySelector("[data-action-close]")
    ?.addEventListener("click", () => actionDialog.close());
  actionContent.querySelectorAll("[data-action-choice]").forEach((choice) =>
    choice.addEventListener("click", () => {
      choice.parentElement
        .querySelectorAll("[data-action-choice]")
        .forEach((option) =>
          option.classList.toggle("selected", option === choice),
        );
    }),
  );
  const amountInput = actionContent.querySelector(
    "#action-amount, #repay-amount, #savings-amount",
  );
  amountInput?.addEventListener("input", () => {
    const label = actionContent.querySelector(
      '.action-buttons button[type="submit"]',
    );
    const action = kind === "repay-credit" ? "Repay" : "Add";
    label.textContent = `${action} £${(Number(amountInput.value) || 0).toFixed(2)}`;
  });
  const exchangeFrom = actionContent.querySelector("#exchange-from");
  exchangeFrom?.addEventListener("input", () => {
    actionContent.querySelector("#exchange-to").value = (
      (Number(exchangeFrom.value) || 0) * 1.25
    ).toFixed(2);
  });
  actionContent
    .querySelector("#confirm-freeze")
    ?.addEventListener("click", () => {
      const freezeButton = document.getElementById("freeze-card");
      freezeButton.dataset.frozen = "true";
      freezeButton.textContent = "Unfreeze card";
      showActionSuccess("The card is frozen in this preview only.");
    });
}
function showActionSuccess(message) {
  const success = actionContent.querySelector(".action-success");
  if (success) {
    success.hidden = false;
    success.textContent = message;
  }
  const buttons = actionContent.querySelector(".action-buttons");
  if (buttons)
    buttons.innerHTML =
      '<button type="button" class="button" data-action-close>Done</button>';
  actionContent
    .querySelector("[data-action-close]")
    ?.addEventListener("click", () => actionDialog.close());
}
function handleActionSubmit(event) {
  event.preventDefault();
  const kind = actionDialog.dataset.kind;
  const amountValue = Number(
    actionContent.querySelector(
      "#action-amount, #repay-amount, #savings-amount",
    )?.value || 0,
  );
  const messages = {
    "add-money": `Add money set up for £${amountValue.toFixed(2)}. Payments are not connected in this prototype.`,
    exchange:
      "Exchange preview complete. Currency conversion is not connected to a live rate.",
    "repay-credit": `Repayment of £${amountValue.toFixed(2)} is a preview only; no money was taken.`,
    "add-savings": `Savings deposit of £${amountValue.toFixed(2)} is a preview only; no money was moved.`,
    "browse-esim":
      "Plan selected. eSIM purchase and QR activation are not connected.",
  };
  showActionSuccess(messages[kind]);
}
document
  .querySelectorAll(
    "[data-action]:not(#browse-esim):not(#add-savings):not(#repay-credit):not(#freeze-card)",
  )
  .forEach((button) =>
    button.addEventListener("click", () =>
      openActionSheet(button.dataset.action),
    ),
  );
document
  .querySelector(".dialog-close")
  .addEventListener("click", () => actionDialog.close());
actionDialog.addEventListener("click", (event) => {
  if (event.target === actionDialog) actionDialog.close();
});
document.querySelectorAll('.app-nav [data-page="profile"]').forEach((button) =>
  button.addEventListener("click", () => {
    const user = auth.currentUser;
    document.getElementById("profile-email").textContent =
      user?.email || "Not available";
    document.getElementById("profile-initials").textContent = (
      user?.email?.[0] || "U"
    ).toUpperCase();
    document.getElementById("profile-name").textContent =
      user?.email || "Your account";
  }),
);
renderTransfer();
