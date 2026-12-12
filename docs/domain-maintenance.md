# Domain maintenance

Keep account details, network inventories, message headers and DNS exports in private storage. Record a baseline before each provider change and make one change at a time.

## Registration and DNS signing

1. Confirm the current registrar, expiration date, auto-renewal payment method, recovery contacts, MFA and transfer lock in the registrar account. Keep the Cloudflare nameservers in place.
2. Check for an existing parent DS record with `dig +dnssec DS omt-assist.org`. If one exists, reconcile it with Cloudflare before changing signing.
3. Enable DNSSEC in Cloudflare. Wait for signed answers from the authoritative servers. Publish the exact DS fields shown in Cloudflare at the registrar.
4. After propagation, confirm Cloudflare reports active signing and a validating resolver returns the expected records and authenticated data flag for `dig +dnssec omt-assist.org A`. Verify the site and mail records too.
5. To roll back, remove the DS at the registrar first. Wait for the parent DS and cached copies to expire and confirm absence before disabling signing in Cloudflare.

## HTTPS

The zone requires TLS 1.2 or later. Check agent clients and other integrated services after any change. Confirm the managed certificate renews for both website names. For a www redirect regression, disable only the website redirect rule and recheck both names.

Before changing origin encryption, inventory affected proxied origins and confirm each presents an unexpired, trusted certificate covering the correct name. Verify the Pages site and other services independently. If a strict-mode rollout causes origin certificate errors, restore the previous setting and resolve the certificate issue before retrying.

## Mail and private DNS

- Verify SES identity status and DKIM selectors across all active accounts and regions, including rotation keys. Compare with DNS. An empty TXT response alone is insufficient reason to remove a selector.
- Use a controlled delivery test for each sender. Check aligned DKIM and DMARC results and the intended SPF result in the receiving mailbox. Verify inbound mail and aggregate report delivery. Only consider stricter DMARC enforcement after reviewing legitimate traffic over a full sending cycle.
- Retain DNS-only mail routing. Back up DNS values before any change. Restore the previous record if a tested sender or recipient stops working.
- Check service dependencies and certificate renewal methods before changing internal names. Configure and test private resolution on approved devices first. Retain the public record until clients have migrated. If needed, restore the prior record and verify resolution again after its TTL.
