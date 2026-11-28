# Flous AI — How it works

A short walk through the app, in the order a user meets it.

## 1. Onboarding

Three quick steps:
1. **How do you want to start?** Choose *Explore with demo data* (two months of sample SMS, bills and a goal) or *Start from scratch*.
2. **Monthly budget:** how much you spend a month.
3. **Savings goal:** what you're saving for (you can skip this step).

## 2. Adding SMS

Tap **+ Add SMS**. There are four ways to get messages in:
- **Paste** one SMS from a bank, card, InstaPay, wallet or Fawry (Arabic or English).
- **Import list:** paste several SMS, with an empty line between them.
- **Import JSON file:** use **Download a sample file (10 messages)**, then import it.
- **Simulate incoming SMS:** sends one random, realistic SMS.

Each SMS becomes a transaction with an amount, merchant, category and tags (*keep*, *review* or *cut*, with a reason). OTP codes, ads and balance messages are ignored automatically.

**Bill detection:** if a payment repeats every month (rent, internet, Netflix), the app suggests *"Looks like a monthly bill"*. Choose **Add as bill** or **Not a bill**.

## 3. The screens

- **Home:** the spending-this-month bar (good, careful or over), the savings goal bar, the tip of the day, upcoming bills, category budgets and the notifications bell.
- **Activity:** all transactions as cards. Search, filter by type, category or date, open one to see the original SMS and its tags, then edit the category or note, or delete it.
- **Insights:** spending by category, top merchants, this month vs last month, daily spending, and a month summary.
- **Goals:** your savings goal, category limits (or one monthly budget in Simple mode), and bills. Bills can be added by hand or come from detection.
- **Advisor:** a chat for money questions, with suggested questions to start.

## 4. More and Settings

- **App mode:** *Simple* shows the essentials. *Detailed* adds tags, categories, charts and the Activity tab.
- **Plans:** Free, Subscription (fake payment with a demo card, which can also simulate a declined card) or your own OpenRouter API key.
- **AI usage:** how many advisor questions are used this month.
- **Reset data / Restart app:** wipes your data and goes back to onboarding. Your plan and API key stay.

## 5. Notification Simulator

A web demo can't send real push notifications, so **More → Notification Simulator** lists every alert the real app would send: budget at 80%, bill due in 3 days, goal milestone, month summary and more.

- Each one has a **Send** button and a tooltip saying **when the real app would send it**.
- Tapping Send shows a phone-style banner, built from your real data, and saves the alert to the **inbox** (the bell on Home).
- Some alerts (*Payment recorded*, *budget reached*, *spending too fast*) have no button. They fire on their own when you add an SMS.

## Without AI vs with AI

- **Without an AI plan:** tags, the tip of the day and the month summary are built from your own numbers using smart rules. The advisor chat is locked.
- **With an AI plan:** AI tags the SMS and writes the tip, the summary and the advisor answers. If AI fails, the app falls back to the rules.
