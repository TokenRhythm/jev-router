# Verifying JEV Router downloads

[Download by host](./DOWNLOADS.md) · [GitHub attestation](https://github.com/TokenRhythm/jev-router/attestations/87491296) · [Signed bundle](./release-integrity-87491296.jsonl)

The manifest records exact GitHub Release file names and SHA-256 digests. Verify all the files locally with Python 3.10+ and curl.

```sh
python3 scripts/verify-release-assets.py artifacts/verified --download
```

Maintainers can manually run the **Sign verified release files** workflow on main to check all the pinned downloads and sign a custom integrity statement with the repository's GitHub identity. To verify a downloaded package against this signed statement, use a recent GitHub CLI.

```sh
gh attestation verify tokenrhythm-dsh-jev-router-0.1.0.tgz \
  --repo TokenRhythm/jev-router \
  --signer-workflow TokenRhythm/jev-router/.github/workflows/sign-releases.yml \
  --predicate-type 'https://github.com/TokenRhythm/jev-router/attestations/release-integrity/v1'
```

Add `--bundle releases/release-integrity-87491296.jsonl` to use the checked-in signature bundle. It covers the 31 files listed in the [pinned manifest](https://github.com/TokenRhythm/jev-router/blob/66f6563b490f4f7b1feb78da62cb710b0cc3ebbd/releases/verified-assets.json). Build provenance, publisher agreements, publisher identity checks and marketplace approval are separate.

The Python release workflow runs only on manual dispatch from main. It verifies the existing Python wheel, then requests a short-lived PyPI credential through trusted publishing. It needs a matching PyPI publisher for project `tokenrhythm-jev-router`, owner `TokenRhythm`, repository `jev-router`, workflow `publish-pypi.yml` and no environment. It publishes the same Python distribution for both extras, `[langchain]` and `[cli]`. Never commit an API token.
