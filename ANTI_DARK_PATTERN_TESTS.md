# Anti-Dark-Pattern Test Suite

This checklist proves ClearOut follows its 10 non-negotiable privacy-first principles.

Run these manual tests before any production deployment.

---

## 1. Cancel Button Visibility

**Principle**: NO hidden cancel button. "Cancel plan" lives in Settings, top of page, always visible.

### Test Steps
1. Sign up for a paid plan (Pro or Lifetime)
2. Navigate to Settings
3. Scroll to the top of the Settings page

### Pass Criteria
- [ ] "Cancel Plan" section is at the TOP of the Settings page
- [ ] Cancel button is immediately visible without scrolling
- [ ] No need to contact support, open a chat, or submit a ticket
- [ ] Button is labeled clearly as "Cancel my plan"

---

## 2. Cancellation Completes in One Screen

**Principle**: Cancellation completes in ONE screen. No exit survey required. No multi-step retention maze.

### Test Steps
1. From Settings, click "Cancel my plan"
2. Count the number of clicks required to complete cancellation
3. Note any required forms, surveys, or retention offers

### Pass Criteria
- [ ] Total clicks to cancel: **≤ 2** (one to open, one to confirm)
- [ ] Optional "Pause for 3 months" offer is shown BUT:
  - [ ] "Cancel anyway" button has equal visual weight
  - [ ] "Cancel anyway" button is the same size
  - [ ] "Cancel anyway" completes immediately (no additional steps)
- [ ] No exit survey is required
- [ ] No "Tell us why you're leaving" form blocks the flow
- [ ] Cancellation confirmation appears immediately

---

## 3. No Auto-Renewing Free Trials

**Principle**: A trial ends and the user must actively choose to convert. No auto-renew without explicit reminders.

### Test Steps
1. Create a subscription with `status='trial'`
2. Set `next_renewal_date` to 5 days from now
3. Check email notifications

### Pass Criteria
- [ ] User receives email **3 days before** trial ends
- [ ] User receives email **1 day before** trial ends
- [ ] Each email contains a **one-click cancel link**
- [ ] Trial does NOT auto-convert without user action (or explicit pre-consent)

---

## 4. Pricing Shown as Real Total

**Principle**: Pricing shown as the REAL total. Never "$0.33/day." Always "$9.99/month" and "$119.88/year" side by side.

### Test Steps
1. Visit the landing page
2. Locate the pricing section
3. Review the Pro and Lifetime plan cards

### Pass Criteria
- [ ] Pro plan shows: **"$3.00/mo"** and **"$36.00/year"** (both visible)
- [ ] Lifetime plan shows: **"$29"** with "one-time payment" label
- [ ] No "$0.08/day" or similar daily breakdowns
- [ ] No "was $99, now $29" fake discounts

---

## 5. No Fake Urgency

**Principle**: NO fake urgency. No countdown timers, no "12 people are viewing this," no fabricated scarcity, no pre-checked add-ons.

### Test Steps
1. Visit the landing page
2. Visit the checkout page (if applicable)
3. Review all UI elements

### Pass Criteria
- [ ] No countdown timers ("Offer expires in 5:23")
- [ ] No social proof widgets ("12 people viewing")
- [ ] No "Only 3 spots left" messages
- [ ] No pre-checked checkboxes or add-ons
- [ ] No pre-selected upsells

---

## 6. Data Export Free Forever

**Principle**: Data export is FREE FOREVER, including after cancellation. One click to CSV/JSON.

### Test Steps
1. Sign up and add subscriptions
2. Navigate to Settings → Export Data
3. Click "Export as JSON"
4. Cancel your paid plan
5. Navigate to Settings → Export Data again

### Pass Criteria
- [ ] Export button is visible and enabled while on paid plan
- [ ] Export button is **still visible and enabled** after cancellation
- [ ] Export downloads a valid JSON file
- [ ] JSON contains all subscription data
- [ ] No paywall or "upgrade to export" message

---

## 7. Account Deletion Actually Deletes

**Principle**: Account deletion actually deletes. Confirm via email, purge within 30 days, show a real "Deleted" status.

### Test Steps
1. Navigate to Settings → Delete Account
2. Type "DELETE" to confirm
3. Click "Permanently delete"
4. Check database for user records

### Pass Criteria
- [ ] User must type "DELETE" to confirm (no accidental deletions)
- [ ] Confirmation email is sent to user's email address
- [ ] User record is deleted from `public.users` table
- [ ] All subscriptions are deleted via cascading foreign keys
- [ ] User is signed out immediately after deletion
- [ ] No "We'll delete your data in 90 days" delay (or explicitly state timeline)

---

## 8. No Bank Credentials Required

**Principle**: NEVER ask for bank credentials or bank logins. No Plaid, no screen-scraping. Users enter or paste their own data.

### Test Steps
1. Review the entire app for any bank login prompts
2. Review the "Add Subscription" flow
3. Check for any Plaid or similar integrations

### Pass Criteria
- [ ] No "Connect your bank" button anywhere
- [ ] No Plaid Link integration
- [ ] No credential input fields (bank username/password)
- [ ] Landing page explicitly states: "We never connect to your bank"
- [ ] All data entry is manual, paste, or CSV upload

---

## 9. No Selling or Sharing User Data

**Principle**: No selling or sharing user data. Ever. State it on the landing page.

### Test Steps
1. Visit the landing page
2. Locate the privacy promise section
3. Review the privacy policy (if linked)

### Pass Criteria
- [ ] Landing page includes: "We never sell or share your data. Ever."
- [ ] No third-party tracking scripts (Google Analytics, Meta Pixel, etc.)
- [ ] No session recording tools (Hotjar, FullStory, etc.)
- [ ] Privacy promise is visible and prominent

---

## 10. Access Continues Until End of Paid Period

**Principle**: After cancelling a paid plan, access continues until the end of the paid period, and the UI says exactly that.

### Test Steps
1. Sign up for Pro plan (monthly)
2. Note the `plan_renews_at` date
3. Cancel the plan
4. Check the confirmation message
5. Attempt to use Pro features before `plan_renews_at`

### Pass Criteria
- [ ] Cancellation message states: "Your access continues until [DATE]"
- [ ] User can still access Pro features until `plan_renews_at`
- [ ] After `plan_renews_at`, user is downgraded to Free plan
- [ ] No immediate loss of access upon cancellation

---

## Summary Checklist

Mark each principle as **PASS** or **FAIL**:

- [ ] 1. Cancel button at top of Settings
- [ ] 2. Cancellation completes in ≤ 2 clicks
- [ ] 3. No auto-renewing trials without reminders
- [ ] 4. Real pricing shown ($X/month, $Y/year)
- [ ] 5. No fake urgency or scarcity
- [ ] 6. Data export free forever
- [ ] 7. Account deletion actually deletes
- [ ] 8. No bank login or Plaid
- [ ] 9. No selling or sharing user data
- [ ] 10. Access continues until paid period ends

**All 10 must PASS before deploying to production.**

---

## Notes

This test suite is a **living document**. Update it whenever a new feature is added that could introduce dark patterns.

If a principle is violated, STOP and fix it immediately. These are non-negotiable.

Built with trust, not dark patterns.
