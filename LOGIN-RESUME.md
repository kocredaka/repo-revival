# Login Resume — Kiro CLI on this VM

## Current state (15 Nov 2026 ~23:17 WIB)

- `kiro-cli whoami` → **Not logged in**. No `KIRO_API_KEY`, no stored auth
  (`~/.kiro/settings/cli.json` is empty).
- The Kiro account itself EXISTS (free tier, AWS Builder ID, created via
  browser; signin.aws login saved in Secure Vault). Only the CLI session is
  missing.
- Device-flow probe was run once to capture the exact UX, then killed on
  purpose (the probe code is expired — do NOT reuse it; start a fresh login).

## Exact resume procedure (parent)

1. In a persistent exec session on this VM, run:

   ```bash
   ~/workspace/kiroween-2026/dl/extracted/kirocli/bin/kiro-cli login --license free --use-device-flow
   ```

   (Directory is `kirocli`, not `kiro-cli`. Keep this process running — it
   polls until the browser confirms or the code expires, ~10 min.)

2. The CLI prints:

   ```
   Confirm the following code in the browser
   Code: XXXX-XXXX

   Open this URL: https://view.awsapps.com/start/#/device?user_code=XXXX-XXXX
   ```

3. In a browser task (or by the user): open that URL, sign in with the AWS
   Builder ID (stokacc989@gmail.com; password via Secure Vault), confirm the
   code. The CLI then completes login by itself.

4. Verify on the VM:

   ```bash
   ~/workspace/kiroween-2026/dl/extracted/kirocli/bin/kiro-cli whoami
   ~/workspace/kiroween-2026/dl/extracted/kirocli/bin/kiro-cli chat --list-models
   ```

5. Then run sessions S1–S5 from `KIRO-SESSIONS.md`, in order, from
   `~/workspace/kiroween-2026/repo-revival/`.

## Gotchas

- Do NOT run login with a short timeout and walk away — the polling process
  must stay alive until the browser confirms. If the code expires, just
  re-run step 1 for a fresh code.
- `--license free` = Builder ID path. Do NOT use `--license pro` (Identity
  Center — wrong account type) or `--social` (the account was created via
  Builder ID, not social login).
- Kiro Web (app.kiro.dev) is LOCKED on the free tier — CLI is the only build
  path. The login above is CLI-only and does not need Kiro Web.
- Didit/biometric verification is ONLY for the 4,000-credit request and is
  user-only — it is NOT part of CLI login and must not be touched here.
