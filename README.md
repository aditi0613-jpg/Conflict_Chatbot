# Speak-Up Bot: Conflict Chatbot

This is an anonymous chatbot for hotel employees to report **workplace incivility**. Gemini AI rates how serious each report is, from 0 to 10, and serious cases go to HR.

Part of the AICW Fellowship 2026 project *Workplace Incivility with Hotel Employees* (Aditi Bains).

## How it works

1. The employee describes what happened. No sign-in and no name are needed.
2. The bot asks three button questions: who was involved, how often it has happened, and which department the employee works in.
3. Gemini rates the report as **Low**, **Moderate**, **High** or **Critical** and names the type of incivility. If the AI is unavailable, keyword rules rate it instead.
4. What happens next depends on the rating:
   - **High or Critical:** the report is sent to HR automatically, with a recommended action.
   - **Moderate:** the employee chooses whether to send it to HR.
   - **Low:** the employee chooses whether to log it so HR can spot patterns.
5. The employee can add a contact if they want HR to follow up.
6. HR reads reports in `admin.html`. Only approved Google accounts can open this page.

| File | What it is |
|---|---|
| `index.html` | The chatbot page |
| `admin.html` | HR Inbox (Google sign-in) |
| `config.js` | Your Firebase and Gemini keys |
| `js/bot.js`, `js/severity.js` | Chatbot logic and AI severity check |
| `firestore.rules` | Database security rules. Paste these into Firebase. |

## Setup (free)

### 1. Firebase: database and HR login

1. Go to https://console.firebase.google.com and click **Create a project**.
2. Open **Firestore Database → Create database**. Choose **Production mode** and the location `asia-south1`.
3. Open the **Rules** tab and paste in `firestore.rules`. Edit the HR email list, then click **Publish**.
4. Open **Authentication → Sign-in method**, turn on **Google** and click **Save**.
5. Open **Authentication → Settings → Authorized domains** and add `aditi0613-jpg.github.io`.
6. Open **Project settings → Your apps**, add a **Web app** (`</>`) and copy its config values into `config.js`.

### 2. Gemini API key

1. Go to https://aistudio.google.com and choose **Get API key → Create API key**. Paste the key into `config.js`.
2. In https://console.cloud.google.com, open **APIs & Services → Credentials** and click the key.
   - Under **Application restrictions**, choose **Websites** and add `https://aditi0613-jpg.github.io/*`.
   - Under **API restrictions**, restrict the key to the **Generative Language API**.

Do this step. The key can be seen in public code, so the restriction is what stops others using it.

### 3. Turn on GitHub Pages

Open the repo's **Settings → Pages**. Set **Source** to **Deploy from a branch**, then choose `main` and `/ (root)`. Click **Save**.

After a minute or two the chatbot is live at https://aditi0613-jpg.github.io/Conflict_Chatbot/ and the HR inbox at https://aditi0613-jpg.github.io/Conflict_Chatbot/admin.html

## Privacy

- Reports store no name, login or IP address.
- Report text is sent to Google's Gemini API to rate severity, and the chatbot tells users this.
- Only the HR emails listed in `firestore.rules` can read reports.
- The severity score is a guide for HR, not a final judgement.
- Anyone in danger is told to call security or 112.
