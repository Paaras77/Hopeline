# Hopline

**Project by Paaras Sharma**

## Visit the hosted website

<a href="https://hopeline-fff13.web.app"><img src="public/icons/hopline-frog.svg" alt="Click the Hopline frog to visit the hosted website" width="96"></a>

### [Open the Hopline website →](https://hopeline-fff13.web.app)

Hopline is a student concept for a responsive money-transfer dashboard it for Lemfi. It brings common money tasks—sending and requesting money, viewing currency accounts, savings, credit, eSIM plans, cards, and transfer activity—into one interface. The project explores how a clear, consistent interface can make cross-border money tools easier to understand and navigate.

> Hopline is a learning prototype, not a financial service. It does not send, hold, or process money. Figures, rates, recipients, transfers, and product actions shown in the interface are examples. Firebase Authentication is used for the email/password sign-up and login flow; profile and identity-document fields are not saved to Firebase.

## Tools and technologies

- HTML, CSS, and vanilla JavaScript
- Firebase Authentication (email and password)
- Firebase Hosting
- SVG navigation and brand icons
- Degular and Gulfs Display font files
- Codex for implementation support and iterative UI fixes

## Development prompts and outcomes

The following are representative prompts used during development, lightly shortened for readability. The attached screenshots and design boards were visual references; their contents were treated as design guidance rather than separate user instructions.

## Development with Codex

The table below lists the prompts I gave Codex during development and what each one helped create or change.

| Development stage | Prompt | What Codex helped create or change |
|---|---|---|
| **Page structure and onboarding** | "Set up the UI for the page using Imaging I provide; it's going to be a single-page website. This is the user flow for the UI Images help me with onboarding first." | Built the single-page onboarding and authentication screens from the supplied flow references. |
| **File organization** | "Can you separate the script styles from the HTML file?" | Separated the page markup, styles and app behaviour into their own HTML, CSS and JavaScript files. |
| **Authentication** | "Use the login.js to help me set up the authentication of my login and signup, and make sure the image part of login does not send the image to Firebase. Just the login details." | Connected the email/password login and signup flow to Firebase Authentication. The identity-upload UI is not sent to Firebase. |
| **Dashboard and product screens** | "Make these connecting pages for the for the nav bar," followed by requests to complete the remaining screens and flows. | Added the dashboard and product views, navigation, transfer steps, activity, transaction details, receipts and result states. |
| **Responsive layouts and design foundation** | "Set up the tablet view for the website according to these pages Images," then "make changes all over the website so that it matches the foundation Image rules for the cards so they look exactly the same." | Adjusted the desktop and tablet layouts, colour tokens and component styling, then applied the supplied typography and font files. |
| **Branding and navigation** | "Use these SVG files for the navbar for the icons," then "use this as icon and lgo on the website and favicon." | Wired in the supplied navigation icons and added the Hopline frog SVG mark, which also serves as the site icon and favicon. |
| **Interaction and visual fixes** | "On the activity page … the button should be request money and connected to the request page," plus requests about Home cards, status chips, currency switching and alignment. | Connected navigation and card interactions, corrected Home card destinations and hover indication, and aligned the status and component styling with the references. |
| **Invite popup** | "Create invite link and code as a popup for invite friend." | Added a share/copy invite dialog with a demo code and link. No referral rewards service backs it. |
| **eSIM QR code** | "Generate a QR there which links to Play Store LemFi app." | Added a QR image linking to the LemFi Google Play listing, then adjusted the QR layout after reviewing the screenshot. |
| **Default authentication screen** | "When I open the website I want default login page, not signup showing up when the website is loaded." | Made Login the first screen when the site loads. The Create an account option is still available. |

## Problems encountered and resolutions

- **Hosted styles appeared out of date:** Updated the asset query versions so browsers request the latest CSS and JavaScript after deployment. A deployment is still needed for local changes to appear on the hosted site.
- **Color treatments were missing on some components:** Added page- and status-specific styles for product progress bars and activity chips, including the Home recent-activity list.
- **Navigation icons and branding did not match the references:** Replaced text-like or mismatched icons with SVG assets and created a rounded frog SVG for the app mark and favicon. Generated in gemini to have the image for branding used
- **Home cards needed clearer navigation feedback:** Connected the product cards to their matching pages and added a hover/focus preview on the corresponding sidebar item.
- **The eSIM QR looked cramped:** Adjusted its container dimensions, border, image sizing, alignment, and caption styling.
- **Firebase configuration should not be committed:** The project ignores `public/firebase-config.js`. Each local setup must supply its own Firebase web configuration file; only the placeholder example is tracked.

## Run locally

1. Clone or download the repository.
2. In the `public` folder, create `firebase-config.js` using `firebase-config.example.js` as a template and enter your own Firebase project’s web configuration. Enable Email/Password in Firebase Authentication. Do not commit the private local config file.
3. Serve the repository root over HTTP. For example, with Python installed:

   ```bash
   python -m http.server 8000
   ```

4. Open `http://localhost:8000/public/` in your browser.

The app uses JavaScript modules and Firebase’s web SDK, so open it through a local HTTP server rather than opening `index.html` directly with a `file://` URL. Most dashboard content is prototype/example data; authentication requires valid Firebase project configuration.

## Deploy to Firebase Hosting

Install and sign in to the Firebase CLI, then deploy from the repository root:

```bash
firebase deploy --only hosting
```

The Firebase project must be selected in `.firebaserc`, and `public/firebase-config.js` must be present in the deploy environment for the authentication UI to initialize.
