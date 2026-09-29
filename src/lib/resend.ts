import { Resend } from 'resend'

export const resend = new Resend(process.env.RESEND_API_KEY)

export const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'noreply@clearout.app'

export async function sendReminderEmail(
  to: string,
  subscriptionName: string,
  cost: number,
  currency: string,
  renewalDate: string
) {
  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `Reminder: ${subscriptionName} renews in 3 days`,
      html: `
        <p>Your subscription to <strong>${subscriptionName}</strong> will renew in 3 days.</p>
        <p><strong>Amount:</strong> ${currency} ${cost.toFixed(2)}</p>
        <p><strong>Renewal Date:</strong> ${renewalDate}</p>
        <p>If you want to cancel, log in to ClearOut and click the cancel link.</p>
        <p>This data stays in your account. We never sell it.</p>
      `,
    })
  } catch (error) {
    console.error('Failed to send reminder email:', error)
    throw error
  }
}

export async function sendCancellationConfirmation(
  to: string,
  planName: string,
  accessUntil: string | null
) {
  const accessMessage = accessUntil
    ? `Your access continues until ${accessUntil}.`
    : 'Your access has been cancelled.'

  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: 'Your ClearOut plan has been cancelled',
      html: `
        <p>Your <strong>${planName}</strong> plan has been cancelled.</p>
        <p>${accessMessage}</p>
        <p>You can still export your data at any time.</p>
        <p>If this was a mistake, you can resubscribe from your account settings.</p>
      `,
    })
  } catch (error) {
    console.error('Failed to send cancellation email:', error)
  }
}
