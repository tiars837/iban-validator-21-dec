# Fastest Bulk IBAN Checksum Validator

Entry for the make.fun bounty
[u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9).

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/tiars837/iban-validator-21-dec/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/tiars837/iban-validator-21-dec/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

`main.ts` (Node.js 22, standard library only) validates each input line as
an IBAN in one pass over the raw bytes: spaces are skipped, lower-case
letters are upper-cased on the fly, and the mod-97 remainder of the
rearranged IBAN is accumulated with deferred reduction. Lines already
known to be invalid are skipped with a memchr for the next newline.
Answers are written as `CC VALID` / `CC INVALID` (or `XX INVALID` when
the line does not start with two ASCII letters).

## License

MIT — see [LICENSE](LICENSE).
