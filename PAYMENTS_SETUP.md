# EcoCash checkout setup

This project uses a **Paynow Zimbabwe merchant integration with EcoCash enabled** for mobile checkout. Paynow issues the Integration ID and Integration Key; do not use EcoCash customer credentials or another merchant's keys. No Paynow credentials are generated or embedded by this project.

## Register and create the Paynow integration

1. Open [Paynow's registration page](https://www.paynow.co.zw/Customer/Register), create your account, and complete the email validation steps.
2. Sign in and add the bank account details where you want to receive settlements.
3. Open [Other Ways To Get Paid](https://www.paynow.co.zw/Home/Receive), then select **Create/Manage Shopping Carts** and **Create Advanced Integration**.
4. Give the integration a recognizable name. Choose whether the merchant or customer absorbs Paynow fees, and enter the email address for transaction updates.
5. Choose **EcoCash** under Payment Methods. Leave Notification URL blank as Paynow's integration guide instructs when URLs are provided per transaction; this project checks payment status by polling Paynow.
6. Save the integration. On the Integration Keys section, copy its **Integration ID**. Use **Email Key To Company Address** to have Paynow email you the **Integration Key**. Keep that key private. Each integration has its own ID and key.

## Configure and test checkout

For a local deployment, put the values in `.env`. For Render, add them in the service's **Environment** settings instead of uploading `.env`:

```dotenv
PAYNOW_INTEGRATION_ID=your_paynow_integration_id
PAYNOW_INTEGRATION_KEY=your_private_paynow_integration_key
PAYNOW_MIN_AMOUNT=5
PAYNOW_MAX_AMOUNT=15
PAYNOW_CURRENCY=USD
```

Use the ID and key from your own Paynow integration. This project lets the buyer choose an amount from US$5 through US$15. `PAYNOW_CURRENCY` must match the currency configured for the integration. Restart the app and check `/api/payments/ecocash/config`; a configured response should show `enabled: true`, minimum `5`, maximum `15`, and the merchant currency.

New Paynow integrations start in test mode, where no real money moves. For this mobile EcoCash test, the official Paynow test numbers include `0771111111` for success, `0772222222` for delayed success, `0773333333` for cancellation, and `0774444444` for insufficient balance. After at least one successful test transaction, return to Integration Keys and select **Request to be Set Live**. Paynow support reviews the test transaction before enabling live payments. Follow Paynow's instructions when moving live, and update the server's secret values if you generate a new key.

The buyer chooses an amount from the configured range and enters their own EcoCash number and email. The server validates the amount again, starts the Paynow mobile prompt, and polls Paynow using its stored transaction URL. Payment references and poll URLs are stored outside the project web directory. The current app does not connect payments to an account entitlement; a confirmed payment therefore does not automatically unlock Premium.

Keep the Integration Key private. Do not commit `.env`, publish it with the project archive, or paste credentials into public support channels. A real payment integration will remain disabled until both Paynow-issued credentials are supplied.

The login form and its existing credential entries were left intact as requested. Those entries are currently checked in browser-side JavaScript and should not be treated as a secure server authentication boundary.

No music/video API key was inserted. A genuine API key must be issued to your account by the provider you select. Store it in the host's secret manager after confirming the provider's terms allow your intended use.

Provider references: [Paynow Integration Key Generation](https://developers.paynow.co.zw/docs/paynow/integration_generation/), [Paynow Test Mode](https://developers.paynow.co.zw/docs/paynow/test_mode/), [Paynow Node.js Quickstart](https://developers.paynow.co.zw/docs/paynow/nodejs_quickstart/), and [official Paynow Node.js SDK](https://github.com/paynow/Paynow-NodeJS-SDK).
